'use strict';
// Main menu, shared online park, online matches, pause, hold-to-shoot.
(()=>{
const css=document.createElement('style');css.textContent=`#quit,#exitcourt{display:none!important}
#carousel .tile{border-radius:4px;border-left:8px solid var(--hue);background:linear-gradient(105deg,#10131c 62%,var(--hue));transform:skewX(-6deg)!important;text-transform:uppercase;flex:0 0 auto}
.gbtn,.box button{border:0;border-radius:4px;background:#000c;border-bottom:3px solid #e0243a;color:#fff;font:800 14px system-ui;padding:10px 14px}
.gbtn{position:fixed;z-index:45;top:calc(env(safe-area-inset-top,0px) + 64px)}.box{position:fixed;z-index:50;inset:25% 16px auto;background:#10131cf2;border-top:4px solid #e0243a;padding:16px;text-align:center;color:#fff;font:800 18px system-ui}
.box button{margin:6px}.ntag{position:fixed;left:0;top:0;z-index:20;pointer-events:none;color:#fff;font:800 11px system-ui;text-shadow:0 1px 2px #000;white-space:nowrap}
#vs{position:fixed;z-index:44;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 108px);background:#000c;color:#fff;font:800 14px system-ui;padding:6px 12px;white-space:nowrap}#vs:empty{display:none}
body.clean #pad,body.clean #dpad,body.clean #run,body.clean #mbtn,body.clean .tag,body.clean .ntag{display:none!important}`;document.head.append(css);
const btn=(t,f,c)=>el('button',{type:'button',textContent:t,className:c||'',onclick:f});
let box=null;const shut=()=>{box?.remove();box=null};
function ask(title,...b){shut();box=el('div',{className:'box'},el('div',{textContent:title}),...b);document.body.append(box)}
// main menu: keep four tiles
const keep={'Practice Court':0,'MyPLAYER':0,'Locker Room':0,'My Park':0};
for(const t of[...$('carousel').children]){const b=t.querySelector('b');if(!(b.textContent in keep)){t.hidden=true;t.style.display='none';continue}
 if(b.textContent=='My Park'){b.textContent='Online';t.querySelector('span').textContent='Everyone in one park'}
 if(b.textContent=='Practice Court')t.onclick=()=>ask('Choose your court',...[['city','City Blocks'],['night','Cilantro Beach'],['alps','Alpine']].map(([id,n])=>btn(n,()=>{shut();profile.court=id;saveProfile();setCourt(id);play('practice');selecting=false;sel.hidden=true})),btn('Back',shut))}
// server connection
let UID='';try{UID=localStorage.getItem('ghh-uid')||''}catch{}
if(!UID){UID=Math.random().toString(36).slice(2,12)+Date.now().toString(36);try{localStorage.setItem('ghh-uid',UID)}catch{}}
window.netInfo=()=>({uid:UID,others,match:match?.id});
let ws=null,match=null,others=new Map(),waiting=null;
// a MyCourt is its own place, named after its owner
const here=()=>document.body.classList.contains('mycourt')?{map:'mc:'+(window.mcOwner||UID),off:[0,0]}:parkInfo();
const send=d=>{if(ws?.readyState==1&&!(ws.bufferedAmount>32768&&((d.t=='s'&&d.s)||(d.t=='r'&&d.d?.H))))ws.send(JSON.stringify(d))};
const human=()=>typeof cpu!='undefined'&&cpu?rival:me;
const vs=el('div',{id:'vs'});document.body.append(vs);
let tried=0;
function connect(){if(ws&&ws.readyState<2||Date.now()-tried<5000)return;tried=Date.now();ws=new WebSocket(location.origin.replace(/^http/,'ws'));
 ws.onopen=()=>send({t:'hello',uid:UID,p:{...human().profile,owned:[]},m:human().character.model});
 ws.onclose=()=>{for(const id of[...others.keys()])drop(id);if(match){match=null;shut();flash('Connection lost')}if(game.mode!='menu')setTimeout(connect,3000)};
 ws.onmessage=e=>{const d=JSON.parse(e.data);if(d.t=='saved')return window.onSaved?.(d);if(d.t=='chat')return window.onChat?.(d);if(d.t=='who')return window.onWho?.(d.list);if(d.t=='court')return window.onCourt?.(d);if(d.t=='state'||d.t=='admin')return window.onServer?.(d);
  if(d.t=='body')window.onBody?.(d);else if(d.t=='hello')add(d);else if(d.t=='bye')drop(d.id);
  else if(d.t=='all'){window.gnState={busy:d.busy||[],pos:d.pos||0};for(const[id,s]of d.list){const o=others.get(id);if(o){o.s=s;o.seen=performance.now()}}}
  else if(d.t=='match'&&(window.ghOnline||waiting)){if(waiting){const go=waiting.go;waiting=null;go()}match={id:d.opp,done:false};shut();waiting=null;game.score=0;window.vsCut?.(others.get(d.opp)?.name);window.start1v1(d.host,others.get(d.opp))}
  else if(d.t=='r')window.on1v1(d.d);
  else if(d.t=='left'&&match){match=null;flash('Opponent left');window.left1v1()}
  else if(d.t=='won'&&match&&!match.done){match=null;streak=0;flash('You lost');window.walkOff()}}}
window.ghPlayers=()=>[...others.values()].map(o=>({name:o.name,lv:o.s?.ban||1}));
function add(d){const p=sanitize(d.p),key=JSON.stringify([d.m,p.name,p.number,p.body,p.look,p.equipped,p.colors,p.fabrics]),had=others.get(d.id);if(had&&had.key===key){had.p=p;return}
 drop(d.id);const c=createCharacter();c.model=Object.hasOwn(CHARS,d.m)?d.m:'custom';skinModel(c);c.build(p);loadModel(c.model);
 const tag=el('div',{className:'ntag',hidden:true});document.body.append(tag);others.set(d.id,{key,uid:d.uid,p,name:p.name,character:c,tag,x:0,z:0,vx:0,vz:0,yaw:0,phase:0,feet:createFeet(0,0),blender:createBlender(),s:null})}
function drop(id){const o=others.get(id);o?.tag.remove();o?.character.dispose();o?.cpu?.dispose();others.delete(id)}
// got next: wait in line for a court, or call with null to hop off
window.netWait=(spot,go)=>{if(spot){waiting={spot,go};connect();send({t:'queue',spot})}else if(waiting){waiting=null;send({t:'unqueue'})}};
function quit(){shut();send({t:'leave'});match=waiting=null;for(const o of others.values())o.tag.hidden=true;$('leave').click();if(game.mode!='menu')$('leave').click()}
const pause=btn('II Pause',()=>ask(match?'Leaving counts as quitting':'Paused',btn('Resume',shut),btn('Settings',()=>{shut();window.openSettings()}),...(document.body.classList.contains('mycourt')?[btn('My appearance',()=>{shut();window.mcMenu()}),btn('Animations',()=>{shut();window.mcMenu('Animations')})]:game.mode=='mypark'?[btn('Animations',()=>{shut();parkAnims()})]:[]),...(window.ghOnline?[btn('Back to park',()=>{shut();if(match)$('leave').click();else window.leaveShootaround()})]:[]),btn('Main menu',quit)),'gbtn');pause.style.left='10px';
const hide=btn('Hide buttons',()=>{const on=document.body.classList.toggle('clean');hide.textContent=on?'Show buttons':'Hide buttons'},'gbtn');hide.style.right='10px';
document.body.append(pause,hide);
// animation loadout from the park: same screen as MyPLAYER, and Done returns you to where you stood
function parkAnims(){const restore=window.parkHold(),back=$('back'),old=back.onclick;
 game.mode='menu';document.body.classList.add('inmenu');show('locker');ui.tab='Animations';ui.view='anim';game.turn=game.turnV=0;
 $('ptitle').textContent='Animations';$('tabs').replaceChildren();setPreview('shot');renderTab();
 back.textContent='Done';back.onclick=()=>{if(me.character.loaded)window.keepPlayer();saveProfile();back.onclick=old;back.textContent='Back';show('play');restore();document.body.classList.remove('inmenu','away')}}
// hold the screen still to fill the meter, let go to shoot
let hold=null,timer=0,lastTouch=performance.now();
canvas.addEventListener('pointerdown',e=>{lastTouch=performance.now();if(game.mode=='menu'||game.mode=='mypark'||hold||e.clientX<innerWidth/2||localStorage.getItem('ghh-hold')=='off')return;hold={id:e.pointerId,x:e.clientX,y:e.clientY,on:false};timer=setTimeout(()=>{hold.on=true;input.shoot=true},180)});
canvas.addEventListener('pointermove',e=>{if(hold&&e.pointerId==hold.id&&!hold.on&&hypot(e.clientX-hold.x,e.clientY-hold.y)>12){clearTimeout(timer);hold=null}});
for(const n of['pointerup','pointercancel'])canvas.addEventListener(n,e=>{if(hold&&e.pointerId==hold.id){clearTimeout(timer);if(hold.on)input.shoot=false;hold=null}});
window.net={send,connect,ready:()=>ws?.readyState==1};let sent='';setInterval(()=>{connect();const h=human(),k=JSON.stringify([h.profile,h.character.model]);if(ws.readyState==1&&k!=sent){sent=k;send({t:'hello',uid:UID,p:h.profile,m:h.character.model})}},2000);
// send my state
setInterval(()=>{const live=game.mode!='menu';pause.hidden=hide.hidden=!live;
 if((!live||game.mode=='mypark')&&window.ghOnline){window.ghOnline=false;match=null;streak=0;send({t:'unqueue'});send({t:'leave'});window.ghMatch(null)}
 if(!live){vs.textContent='';send({t:'s',s:null});return}connect();if(waiting)send({t:'queue',spot:waiting.spot});
 const hu=human();if(!hu.J)return;const{map,off}=here(),walk=game.mode=='mypark';
 const s={map,x:+(hu.x+off[0]).toFixed(2),z:+(hu.z+off[1]).toFixed(2),yaw:+hu.yaw.toFixed(2),vx:+hu.vx.toFixed(1),vz:+hu.vz.toFixed(1),n:+game.clock.toFixed(1),score:game.score,afk:performance.now()-lastTouch>60000&&!input.x&&!input.y};
 if(streak>2&&window.ghOnline)s.fire=off;
 s.ban=window.myBan?.();s.ph=window.phoneOut?1:0;s.pk=!map.startsWith('mc:')&&(walk||document.body.classList.contains('inpark'));
 if(!walk){s.o=off;s.j=Array.from(hu.J.bones,(v,i)=>Math.round((v+(i%16==12?off[0]:i%16==14?off[1]:0))*100)/100);const ai=hu===me?rival:me;
  if(window.pickupLive?.()&&ai.J){const{name,number,body,look,equipped,colors,fabrics}=ai.profile,worn=Object.values(equipped),pick=o=>Object.fromEntries(worn.filter(i=>o[i]!=null).map(i=>[i,o[i]]));
   s.c={j:Array.from(ai.J.bones,v=>Math.round(v*100)/100),p:{name,number,body,look,equipped,colors:pick(colors),fabrics:pick(fabrics)}}}
  s.ball=[game.ball.p[0]+off[0],game.ball.p[1],game.ball.p[2]+off[1]].map(v=>+v.toFixed(2))}
 send({t:'s',s});
 const o=match&&others.get(match.id);vs.textContent=match?`YOU ${game.score}  -  ${o?.s?.score??0} ${o?.name??'OPPONENT'}`:'';
 if(match&&!window.v1v1()&&game.score>=21){match=null;send({t:'won'});send({t:'leave'});streak++;flash(streak>2?streak+' win streak':'You win');hold_=Date.now()+4000}
 window.ghMatch(match?{me:game.score,them:o?.s?.score??0,name:o?.name??''}:null);
 if(window.ghOnline&&!match&&Date.now()>hold_)send({t:'queue',spot:window.ghOnline})},100);
let hold_=0,streak=0;
window.winNet=()=>{send({t:'won'});send({t:'leave'});match=null;streak++;hold_=Date.now()+4000};
// draw everyone in the same park
let cam=null,last=performance.now();const oldWorld=drawWorld;
drawWorld=(c,shadow)=>{oldWorld(c,shadow);window.drawOthers(c)};
window.drawOthers=c=>{cam=c;const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 const{map,off}=here(),keepTint=tintFor;tintFor={};
 for(const[cid,o]of others){o.cid=cid;const s=o.s;if(game.mode=='menu'||(window.v1v1()&&o===others.get(match?.id))||!s||s.map!=map||now-o.seen>3000){o.tag.hidden=true;continue}
  const k=Math.min(1,dt*10),x=s.x-off[0],z=s.z-off[1];if(hypot(x-o.x,z-o.z)>4){o.x=x;o.z=z;o.feet=createFeet(x,z)}
  o.x+=(x-o.x)*k;o.z+=(z-o.z)*k;Object.assign(o,{vx:s.vx,vz:s.vz,yaw:s.yaw});
  let bones,tag=[o.x,o.z];if(s.j?.length==240&&s.o){const V=window.courtView(s.o),local=Float32Array.from(s.j,(v,i)=>v-(i%16==12?s.o[0]:i%16==14?s.o[1]:0));bones=V.bones(local);
   const at=V.point([s.x-s.o[0],0,s.z-s.o[1]]);tag=[at[0],at[2]];
   if(s.c?.j?.length==240){const key=JSON.stringify(s.c.p);if(o.cpuKey!==key){o.cpuKey=key;o.cpu||=createCharacter();o.cpu.build(sanitize(s.c.p))}o.cpu.draw(c,V.bones(s.c.j))}
   obj.use({VP:c.VP,eye:c.eye,style:0});drawObj(sphere,V.point([s.ball[0]-s.o[0],s.ball[1],s.ball[2]-s.o[1]]),[BR,BR,BR],2,identity3)}else{o.phone=s.ph;bones=parkPose(o,dt);if(s.ph)window.drawPhoneProp?.(c,o)}
  o.character.draw(c,bones);window.setBan(o.tag,o.name+(s.afk?' (AFK)':''),s.ban);window.placeBan(o.tag,cam,...tag);window.chatPlace?.(o.cid,c,...tag)}
 tintFor=keepTint;
 const spots=[...others.values()].filter(o=>o.s?.fire&&o.s.map==map&&now-o.seen<3000).map(o=>o.s.fire);if(streak>2&&window.ghOnline)spots.push(off);
 if(game.mode!='menu')for(const f of spots)burn(c,+f[0]-off[0],+f[1]-off[1],now/1000)};
function burn(c,x,z,t){obj.use({VP:c.VP,eye:c.eye});const flame=(px,pz,i)=>{const h=.35+.2*Math.sin(t*11+i*2.3)+.1*Math.sin(t*17+i);
  drawObj(sphere,[px,h*.8,pz],[.2,h,.2],7,identity3,[1,.3,0]);drawObj(sphere,[px,h*.6,pz],[.11,h*.6,.11],7,identity3,[1,.85,.15])};
 for(let k=0;k<=20;k++){const u=-7.5+k*.75,v=-7.6+k*.76;flame(x+u,z-7.6,k);flame(x+u,z+7.6,k+7);flame(x-7.5,z+v,k+13);flame(x+7.5,z+v,k+19)}}
})();

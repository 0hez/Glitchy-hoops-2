'use strict';
// Pickup 1v1: tap-only labels over every court, CPU games against a freshly randomised coded player,
// instant next game after a win or loss, and a real "got next" player takes over from the CPU.
(()=>{
let run=null,saved=null,lastSkin='',lastHair=-1,lastName='',cam=null,sheet=null;
document.head.insertAdjacentHTML('beforeend',`<style>
.ctag{position:fixed;left:0;top:0;z-index:22;display:flex;flex-direction:column;align-items:center;gap:3px}.ctag[hidden]{display:none}
.ctag button{min-width:92px;padding:4px 10px;border-radius:20px;border:1px solid #ffd76a;background:linear-gradient(135deg,#1b1233ee,#090611ee);color:#ffe9ad;font:900 italic 11px 'Big Shoulders Display',system-ui;letter-spacing:1.5px;text-transform:uppercase;white-space:nowrap;box-shadow:0 0 8px #ffb02e55,inset 0 1px 0 #fff3;touch-action:manipulation}
.ctag button[hidden]{display:none}.ctag button+button{border-color:#c084fc;color:#eeddff;box-shadow:0 0 8px #a855f766,inset 0 1px 0 #fff3}
#to{position:fixed;z-index:55;left:50%;top:50%;translate:-50% -50%;width:230px;padding:14px;border-radius:16px;border:1px solid #ffd76a;background:linear-gradient(160deg,#1b1233f5,#07050df5);color:#fff;text-align:center;font:900 italic 18px 'Big Shoulders Display',system-ui;text-transform:uppercase;box-shadow:0 0 30px #7c3aed66}
#to button{margin:3px;padding:8px 12px;border-radius:20px;border:1px solid #6b55a0;background:#150f28;color:#fff;font:inherit;font-size:15px}
#to b{display:inline-block;min-width:70px;font-size:40px;color:#ffd76a;vertical-align:middle}#to .go{display:block;width:100%;margin:8px 0 0;background:#e0243a;border-color:#ff8a98}
#pfilm{position:fixed;inset:0;z-index:95;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:linear-gradient(115deg,#3b0764 50%,#7a0f1e 50%);color:#fff;font:900 italic 24px 'Big Shoulders Display',system-ui;text-transform:uppercase;border-block:10vh solid #000;animation:pin .3s ease-out}
#pfilm b{font-size:62px;color:#ffd76a}#pfilm[hidden]{display:none}@keyframes pin{from{translate:100% 0}}
body.mycourt.mc1v1 #sb{display:flex!important}</style>`);
const film=el('div',{id:'pfilm',hidden:true});document.body.append(film);
const pickOne=a=>a[Math.random()*a.length|0];
const COLORS=['#f4f4f4','#15151a','#c4122f','#1c2a6b','#ff7a2f','#0b5d4a','#ffd23f','#5b2a86','#23b5d3','#e85d9e','#7a7f87','#8b5a2b'];
const NAMES=['DEUCE','KILO','TRE','BUCKETS','SKIP','SMOKE','ACE','DIME','CHEF','JET','MOOSE','ICE','BLOCK','ZAY','NIKO','REESE'];
// a new coded player every time: never the same skin or hair twice in a row
function randomFit(plain){
 const equipped={socks:'crew',sleeve:'none',head:'none',extra:'none'},colors={};
 for(const slot of Object.keys(DATA.clothing)){ // the whole store, drip included, nothing to pay
  let ids=Object.keys(DATA.clothing[slot]).filter(id=>id!='none'||!['top','bottom','shoes'].includes(slot));
  if(plain)ids=ids.filter(id=>!DATA.clothing[slot][id]?.drip); // crowd NPCs skip printed clothes: each needs its own texture
  if(!ids.length)continue;if(['head','sleeve','extra'].includes(slot)&&Math.random()<.4)ids=['none'];
  const id=equipped[slot]=pickOne(ids);const it=DATA.clothing[slot][id];if(it?.colors&&!it.drip)colors[id]=[pickOne(COLORS),pickOne(COLORS),pickOne(COLORS)]}
 lastSkin=pickOne(DATA.skins.filter(s=>s!=lastSkin));lastHair=pickOne(DATA.hair.map((_,i)=>i).filter(i=>i!=lastHair));lastName=pickOne(NAMES.filter(n=>n!=lastName));
 const h=185+Math.random()*19|0;
 return sanitize({name:lastName,number:Math.random()*100|0,equipped,colors,
  look:{skin:lastSkin,hair:lastHair,hairColor:pickOne(['#17110e','#3a2416','#6b4a2a','#b8862b','#7a1f1f','#d9d9d9'])},
  body:{heightCm:h,weightKg:h-105+Math.random()*25|0,wingspanCm:h+5+Math.random()*10|0}})}
window.randomFit=randomFit;window.pickupLive=()=>!!run&&game.mode=='park';
function dress(){
 if(!saved)saved=JSON.parse(JSON.stringify(rival.profile));
 Object.assign(rival.profile,randomFit());
 rival.character.model='custom';rival.character.build(rival.profile)}
function stop(){if(run){clearTimeout(run.timer);arcadeTarget=0}run=null;film.hidden=true;document.body.classList.remove('mc1v1');sheet?.remove();sheet=null}
function restore(){if(!saved)return;Object.assign(rival.profile,saved);saved=null;rival.character.build(rival.profile)}
function begin(where,court,to){
 if(where=='park'){if(!window.parkPlay(court,'cpu')){stop();window.leaveShootaround();return}}else window.myCourtPlay('cpu');
 run={where,court,to,leaving:null,timer:0};arcadeTarget=to==11?0:to;dress();
 if(where=='mine')document.body.classList.add('mc1v1');
 flash(`${rival.profile.name}: first to ${to}`,'#ffd23f')}
// ---------- how far the game goes
function askTo(where,court){
 let n=11;try{n=+localStorage.getItem('ghh-to')||11}catch{}
 sheet?.remove();const num=el('b',{textContent:n});
 const set=v=>{n=Math.min(99,Math.max(1,v));num.textContent=n},btn=(t,f,c)=>el('button',{type:'button',textContent:t,onclick:f,className:c||''});
 sheet=el('div',{id:'to'},el('div',{textContent:'Game to'}),el('div',{},btn('−',()=>set(n-1)),num,btn('+',()=>set(n+1))),
  el('div',{},...[5,11,15,21].map(v=>btn(v,()=>set(v)))),
  btn('Play',()=>{try{localStorage.setItem('ghh-to',n)}catch{}sheet.remove();sheet=null;if(game.mode=='mypark')begin(where,court,n)},'go'),
  btn('Cancel',()=>{sheet.remove();sheet=null}));
 document.body.append(sheet)}
// ---------- floating labels (walk straight through them, tap to play)
const tags=[];
function tag(i){if(tags[i])return tags[i];const t=el('div',{className:'ctag',hidden:true}),b=(text,f)=>el('button',{type:'button',textContent:text,onclick:e=>{e.stopPropagation();unlockAudio();f()}});
 t.append(b('Shootaround',()=>{if(t.where=='park')window.parkPlay(t.court,'shoot');else{window.myCourtPlay('shoot');dress()}}),b('CPU 1v1',()=>askTo(t.where,t.court)),b('Clear court',()=>window.clearCourt(t.court)));
 document.body.append(t);return tags[i]=t}
function place(){
 const walking=game.mode=='mypark'&&!selecting&&cam&&!document.querySelector('#shop,.box,#gate,#acct,#to,#spot:not([hidden])');
 const mine=document.body.classList.contains('mycourt');
 const list=!walking?[]:mine?[{where:'mine',court:0,x:0,z:1}]:window.parkApi.C.map((c,i)=>({where:'park',court:i,x:c[1],z:c[2],busy:window.gnState?.busy.includes(window.parkApi.map+':'+c[0])}));
 for(let i=0;i<Math.max(list.length,tags.length);i++){const t=tag(i),c=list[i];
  const p=c&&!c.busy&&Math.hypot(me.x-c.x,me.z-c.z)<26&&cam.project([c.x,2.7,c.z]);t.hidden=!p;if(!p)continue;
  t.where=c.where;t.court=c.court;const x=t.lastChild;x.hidden=c.where!='park'||window.nearCourt()!==c.court;if(!x.hidden){const label=window.courtCleared?.(c.court)?'Bring CPUs back':'Clear court';if(x.textContent!=label)x.textContent=label}t.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-50%)`}}
const oldCamera=makeCamera;makeCamera=(...a)=>cam=oldCamera(...a);
const oldRender=render;render=dt=>{oldRender(dt);place()};
// ---------- any change of mode ends the CPU game and gives the rival their own look back
const oldStart=startMode;startMode=m=>{stop();oldStart(m);restore()};
const oldMenu=enterMenu;enterMenu=()=>{stop();oldMenu();restore()};
// ---------- win or lose: cutscene, then straight into the next game
const oldEnd=endGame;endGame=(won,title)=>{
 if(!run||run.leaving)return oldEnd(won,title);if(game.over)return;
 const parkCourt=window.parkCourt;window.parkCourt=()=>false;try{oldEnd(won,title)}finally{window.parkCourt=parkCourt}
 $('end').hidden=true;const{where,court,to}=run;
 film.replaceChildren(el('b',{textContent:won?'You win':'You lose'}),el('div',{textContent:`${game.score} - ${game.oppScore}`}),el('div',{textContent:'Next man up…'}));film.hidden=false;
 run.timer=setTimeout(()=>{$('end').hidden=true;begin(where,court,to)},1900)};
// ---------- a real player takes got next: the CPU walks off, then the online game starts
const oldCut=window.vsCut;window.vsCut=name=>{if(!run)oldCut(name)};
const oldMatch=window.start1v1;window.start1v1=(host,opp)=>{
 if(!run)return oldMatch(host,opp);
 clearTimeout(run.timer);film.hidden=true;$('end').hidden=true;game.over=true;game.meter=null;
 run.leaving={t:0,host,opp,id:window.netInfo().match};flash(`${opp?.name||'A player'} has next`,'#ffd23f')};
const oldUpdate=update;update=dt=>{
 const L=run?.leaving;if(!L)return oldUpdate(dt);
 const a=cpu?me:rival,dir=a.x<0?-1:1;L.t+=dt;game.clock+=dt;game.ball.p=[0,-20,0];
 a.vx=dir*3;a.vz=0;a.x+=a.vx*dt;a.yaw=dir*PI/2;a.phase||=0;a.J={...a.J,bones:window.parkPose(a,dt)};
 if(L.t<2.6)return;
 const{where,court,to}=run;run.leaving=null;
 if(window.netInfo().match!==L.id||!L.id)return begin(where,court,to); // they left while we were walking
 stop();oldCut(L.opp?.name);oldMatch(L.host,L.opp)};
const ghMatch=window.ghMatch;window.ghMatch=m=>{ghMatch(m);if(run&&!m)document.body.classList.remove('online')};
})();

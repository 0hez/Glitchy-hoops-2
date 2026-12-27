'use strict';
// wrapped so none of these names can clash with the game's other files
(()=>{
// Defence (block, steal, auto lock), possession cutscene, scoreboard, smarter CPU, "None" green effects, new select screen.
DATA.anims.greenFx.none={name:'None'};DATA.anims.celebration.none={name:'None'};
const oldSave=saveProfile;saveProfile=(...x)=>{try{const a=profile.animations;localStorage.setItem('ghh-none',JSON.stringify([a.greenFx=='none',a.celebration=='none']))}catch(e){}return oldSave(...x)};
try{const[f,c]=JSON.parse(localStorage.getItem('ghh-none'))||[];if(f)profile.animations.greenFx='none';if(c)profile.animations.celebration='none'}catch(e){}
const oldBurst=fx.burst.bind(fx);fx.burst=(k,...x)=>{if(k!='none'&&me.profile.animations.greenFx!='none')oldBurst(k,...x)};
const oldCele=celebratePose;celebratePose=(k,D,t,base)=>k=='none'?[base,0]:oldCele(k,D,t,base);
const oldGreen=onGreen;onGreen=()=>{const a=me.profile.animations,noFx=a.greenFx=='none',noC=a.celebration=='none';
 if(!noFx){oldGreen();if(noC)game.celebrate=null;return}
 sfx.green();if(!noC)game.celebrate={kind:a.celebration=='auto'?['fist','goggles','turn'][random()*3|0]:a.celebration,t:0,wait:true}};
// ---------- Active defender arms (CPU and you)
const oldDef=defensePose;
defensePose=(k,t,contest)=>{const p=oldDef(k,t,contest),a=rival;if(game.mode=='menu'||a.rag||a.ankle||!game.ball.p)return p;
 const d=sub(game.ball.p,[a.x,0,a.z]);if(hypot(d[0],d[2])>2.6&&!(a.act&&a.act.type=='block'))return p;
 const r=dot(d,actorRight(a.yaw)),f=dot(d,actorFwd(a.yaw)),y=game.ball.p[1],act=a.act,i=r>=0?0:1;
 if(act&&act.type=='block'){const T=act.t,side=i?-1:1,J=cpu?sin(PI*ai.jump)*.5:sin(PI*min(1,T/.7))*.45,e=(a,b)=>smooth(clamp((T-a)/(b-a),0,1));
  const cock=[side*.45*k,2.1*k+J,-.18],hit=[clamp(r,-.45,.45),clamp(y-J,1.7*k,2.25*k)+J,clamp(f,.3,.75)],thru=[-side*.3*k,1.2*k+J,.6];
  p.h=p.h.map((h,n)=>{if(n!=i)return{...h,w:mix3(h.w,[-side*.55*k,1.35*k+J,.3],e(0,.15)*(1-e(.5,.7)))};
   let w=mix3(h.w,cock,e(0,.14));w=mix3(w,hit,e(.14,.26));w=mix3(w,thru,e(.26,.42));w=mix3(w,h.w,e(.52,.7));
   return{w,f:norm(mix3([0,1,.1],[-side*.5,-.6,1],e(.18,.42))),n:[0,0,1],pole:[side,-.4,-.2]}});
  const sw=e(.14,.38)*(1-e(.5,.7));p.b=[...p.b];p.b[3]+=.28*sw;p.b[5]+=-side*.35*sw;return p}
 p.h=p.h.map((h,j)=>{const s=j?-1:1,live=[h.w[0]+sin(t*6+j*2)*.09,h.w[1]+sin(t*8+j*3)*.12,h.w[2]+cos(t*5+j)*.08];let w=live,n=h.n;
  if(j==i){const u=act&&act.type=='steal'?sin(PI*min(1,act.t/.4)):.3;w=mix3(live,[clamp(r,-.7,.7),clamp(y,.55*k,1.7*k),clamp(f,.2,.85)],u)}
  return{...h,w,n}});
 if(act&&act.type=='steal'){const u=sin(PI*min(1,act.t/.4));p.b=[...p.b];p.b[0]+=.08*u;p.b[3]+=.3*u;p.b[5]+=(i?.25:-.25)*u}
 return p};
// ---------- Block and steal
let auto=false,cool=0,clock=24,why='';
const near=()=>hypot(rival.x-me.x,rival.z-me.z);
function doBlock(){if(!cpu||cool>0||rival.ankle)return;cool=.8;ai.jump=0;rival.act={type:'block',t:0};const d=game.drive;
 if(d&&d.kind=='dunk'&&!d.done&&!d.poster&&d.u>=.28&&near()<2.4)d.swat=true}
function doSteal(){if(!cpu||cool>0||rival.ankle||rival.stun>0)return;cool=1.1;rival.act={type:'steal',t:0,tried:false}}
const timed=()=>{const a=rival.act;return a&&a.type=='block'&&a.t>.06&&a.t<.6&&near()<2&&!rival.ankle&&!(rival.stun>0)};
function swat(){rival.act={type:'block',t:.24};Object.assign(game.ball,{blocked:true,lucky:false,age:0,stage:0,grazed:0,scored:false,locked:false,v:add(mul(actorFwd(rival.yaw),4.5),actorRight(rival.yaw),(random()<.5?-1:1)*2.5)});game.ball.v[1]=-.8;game.phase='flight';game.celebrate=null;flash('BLOCKED!','#ff5d4a');sfx.floor(8)}
// while you defend, shots are only blocked by your timing, never by chance
function noAuto(fn){const c=contestAmount;contestAmount=()=>min(c(),.72);try{fn()}finally{contestAmount=c}}
const oldRel=release,oldLay=layupRelease,oldSlam=slam,oldPost=posterize;
release=()=>{if(timed()){const s=game.shot;s.released=true;s.releaseU=meterAt(s.mt);s.result='miss';return swat()}game.ball.blocked=false;noAuto(oldRel)};
layupRelease=()=>{if(timed()){game.drive.done=true;return swat()}game.ball.blocked=false;noAuto(oldLay)};
slam=()=>{const d=game.drive;if(d.swat){d.done=true;d.blocked=true;return swat()}oldSlam()};
posterize=()=>{const d=game.drive;if(d.swat)return;if(!cpu)return oldPost();
 if(d.swat===false&&!d.hit&&d.u>=.42&&d.u<=.57){rival.x=me.x+(hoop[0]-me.x)*.3;rival.z=me.z+(hoop[2]-me.z)*.3}oldPost()};
const oldContest=contestAmount;contestAmount=()=>cpu&&ai.jump<1&&near()<1.8?max(oldContest(),.8):oldContest();
let shootHeld=false;
// late-but-fair blocks: swat a ball that has only just left the hand, and meet dunks before the rim
function lateBlock(){const d=game.drive;
 if(d&&d.swat&&!d.done&&d.u>=.52){d.done=true;d.blocked=true;swat()}
 else if(game.phase=='flight'&&game.ball.age<.2&&!game.ball.blocked&&!game.ball.scored&&timed()){game.ball.blocked=true;swat()}}
const oldRival=updateRival;
let bumpCool=0,loose=null,landed=false,plan=null,pushed=null;
function knockLoose(){const d=norm([rival.x-me.x,0,rival.z-me.z]);Object.assign(game.ball,{age:0,stage:0,grazed:0,scored:false,locked:false,v:[d[0]*2.2,1.6,d[2]*2.2]});
 game.phase='loose';game.handler.queue=[];game.sizeQueue=[];game.shot=game.drive=null;loose={t:0};flash('STEAL! Grab it','#3ddc6e');sfx.floor(7)}
// a stolen ball is live: whoever gets to it first plays on from that spot
const flat=a=>hypot(a.x-game.ball.p[0],a.z-game.ball.p[2]);
function takeBall(thief){if(thief){swapRoles();newPlay()}loose=null;clock=24;plan=null;rival.act=me.act=null;rival.stun=me.stun=0;
 game.phase='dribble';game.sizeQueue=[];game.handler.reset(1);flash(cpu?'CPU ball':'Your ball','#ffd23f')}
function stepLoose(dt){const b=game.ball;loose.t+=dt;const ev=[];stepBall(b,dt,ev);for(const e of ev)if(e.type=='floor')sfx.bounce(e.v);
 for(const[i,lo,hi]of[[0,-7,7],[2,-5,5.2]])if(b.p[i]<lo||b.p[i]>hi){b.p[i]=clamp(b.p[i],lo,hi);b.v[i]*=-.5}
 if(loose.t<.35||b.p[1]>1.6)return;const t=flat(rival),m=loose.t<.8?9:flat(me);
 if(min(t,m)<.7||loose.t>6)takeBall(t<m)}
// the CPU presses the same buttons you do, after a human reaction delay
function cpuDefence(dt){if(rival.stun>0||rival.ankle||rival.rag)return;const s=game.shot,d=game.drive;
 const live=s&&!s.released?s:d&&!d.done?d:null;
 if(!live){plan=null;if(game.phase=='dribble'&&!rival.act&&near()<1.15&&random()<dt*(game.handler.name=='cycle'?.3:.8))rival.act={type:'steal',t:0,tried:false};return}
 if(!plan||plan.live!==live){plan={live,t:0,at:(s?METER_T-.3:.3)+(random()-.5)*.4,go:random()<.7};if(d&&d.kind=='dunk'&&random()<.35)d.swat=random()<.5}
 plan.t+=dt;if(plan.go&&plan.t>=plan.at){plan.go=false;if(near()<1.8)rival.act={type:'block',t:0}}}
function bump(dt){bumpCool=max(0,bumpCool-dt);if(game.phase!='dribble'||rival.ankle||rival.rag||rival.stun>0)return;
 const gx=rival.x-me.x,gz=rival.z-me.z,g=hypot(gx,gz);if(g>.7||g<.001)return;const into=(me.vx*gx+me.vz*gz)/g;if(into<1||bumpCool>0)return;
 bumpCool=.9;rival.act={type:'bump',t:0};
 if(random()<.3+(hypot(me.vx,me.vz)-2.5)*.12){rival.stun=.35;flash('Blow by','#ffd23f')}else{me.vx*=.1;me.vz*=.1;sfx.squeak()}}
updateRival=dt=>{const a=rival.act;if(a){a.t+=dt;if(a.t>.7)rival.act=null}
 if(!cpu)cpuDefence(dt);else{if(input.shoot&&!shootHeld&&(game.shot||game.drive))doBlock();shootHeld=input.shoot}
 const act=rival.act;
 if(act&&act.type=='steal'&&!act.tried&&act.t>.16){act.tried=true;const exposed=game.handler.name!='cycle';
  if(game.phase=='dribble'&&near()<1.15&&game.ball.p[1]<(exposed?.55:.42))knockLoose();else{rival.stun=.6;if(cpu)flash('Reached!','#ff5d4a')}}
 bump(dt);
 if(loose&&!cpu){const x=rival.x,z=rival.z,to=norm([game.ball.p[0]-x,0,game.ball.p[2]-z]),v=rival.stun>0?0:3.1;oldRival(dt);rival.x=x+to[0]*v*dt;rival.z=z+to[2]*v*dt;rival.vx=to[0]*v;rival.vz=to[2]*v;return}
 if(rival.stun>0){rival.stun-=dt;if(!cpu){game.freeze=max(game.freeze,rival.stun);return oldRival(dt)}
  const k=[input.x,input.y,input.shoot];input.x=input.y=0;input.shoot=false;oldRival(dt);[input.x,input.y,input.shoot]=k;return}
 if(!cpu||!auto||rival.rag||rival.ankle)return oldRival(dt);
 const to=norm([hoop[0]-me.x,0,hoop[2]-me.z]),goal=loose?[game.ball.p[0],0,game.ball.p[2]]:add([me.x,0,me.z],to,.8),v=sub(goal,[rival.x,0,rival.z]),l=len(v),keep=[input.x,input.y];
 const m=l>.08?moveToward(rival,mul(v,min(1,l*2)/l)):{x:0,y:0};input.x=m.x;input.y=m.y;oldRival(dt);[input.x,input.y]=keep};
// ankle breakers come from momentum: the defender must be moving the wrong way when you cut back
AK.chance=0;
function ankles(){const m=game.handler.move;if(!m||!m.pushed||m===pushed)return;pushed=m;
 if(!hasDefender()||rival.ankle||rival.rag||rival.stun>0||near()>2.1)return;
 const R=actorRight(me.yaw),F=actorFwd(me.yaw),side=m.push.side*game.handler.hand,cut=norm(add(mul(R,side),F,m.push.fwd)),sp=hypot(rival.vx,rival.vz);
 if(sp<.5||(rival.vx*cut[0]+rival.vz*cut[2])/sp>.1)return;
 const r=random();if(r<.25){startAnkle(rival,rival.character.dims);flash('Ankle breaker','#ffd23f')}else if(r<.45){rival.stun=1;flash('Stumble','#ffd23f')}else if(r<.65)rival.stun=.4}
// ---------- CPU offence: more threes, longer combos
think=dt=>{const I=ai.in=pad();if(game.over)return;
 if(loose){if(loose.t>.7)Object.assign(I,moveToward(me,norm([game.ball.p[0]-me.x,0,game.ball.p[2]-me.z])));return}
 if(game.shot){I.shoot=!game.shot.released&&(game.shot.mt||0)<ai.rel;return}
 if(game.phase!='dribble')return;
 const spot=()=>{const a=random()*2.2-1.1,r=random()<.75?7.1:3.5;return[clamp(hoop[0]+sin(a)*r,-7,7),0,clamp(hoop[2]+cos(a)*r,-5,5.2)]};
 if(!ai.pro){ai.pro=true;ai.spot=spot();ai.go=3+random()*4;ai.drive=random()<.3}
 ai.t+=dt;const d=hypot(me.x-hoop[0],me.z-hoop[2]),attack=ai.t>ai.go;
 const goal=attack&&ai.drive?[hoop[0],0,hoop[2]+1.6]:ai.spot,to=sub(goal,[me.x,0,me.z]);
 if(len(to)>.3)Object.assign(I,moveToward(me,norm(to)));
 if(!attack&&ai.t>ai.next&&!game.sizeQueue.length&&!game.handler.queue.length){ai.next=ai.t+.5+random()*.6;
  const all=['cross','between','behind','hesi','snatch'],combo=Array.from({length:1+(random()*4|0)},()=>all[random()*5|0]);
  game.handler.queue=[combo.shift()];game.sizeQueue=combo;if(random()<.25)ai.spot=spot()}
 if(attack&&(!ai.drive||d<3.2||ai.t>ai.go+1.5)){if(ai.drive&&d<3.6&&!ai.tried&&random()<.5){I.dunk=true;ai.tried=true}else I.shoot=true}};
// ---------- Screen: scoreboard, buttons, cutscene
document.head.insertAdjacentHTML('beforeend',`<style>#score{display:none!important}
#sb{display:none;position:fixed;top:calc(4px + env(safe-area-inset-top));left:50%;transform:translateX(-50%);z-index:30;display:flex;background:linear-gradient(#4a4d50,#1d1f21);color:#fff;font:900 8px sans-serif;text-align:center;pointer-events:none;box-shadow:0 2px 8px #0008}
#sb div{padding:2px 9px}#sb b{display:block;font:300 22px sans-serif}#sb .me{background:linear-gradient(120deg,#2f7d32,#56b04a)}#sb .sc{background:#eee;color:#d22;display:flex;align-items:center;font-size:15px}
#hud.def #pad{display:none}#dpad{position:fixed;right:max(14px,env(safe-area-inset-right));bottom:calc(18px + env(safe-area-inset-bottom));display:flex;gap:10px;align-items:flex-end;z-index:30;touch-action:none}
#dpad button{width:74px;height:74px;border-radius:50%;border:2px solid #fff;background:#000a;color:#fff;font:800 13px sans-serif;user-select:none;-webkit-user-select:none}#dpad [data-d=auto]{width:60px;height:60px}#dpad .on{background:#e8791a}
#sel{background:radial-gradient(circle at 50% 30%,#2b4a7a,#0a0d16 70%)!important;font-family:'Big Shoulders Display',Impact,sans-serif!important}#sel h1{text-align:center;margin:8px;font-size:26px;letter-spacing:4px}
#sel .vs b{font-size:56px!important;font-style:italic;color:#ffd23f}#sel .big{filter:drop-shadow(0 0 14px #49a3ff88)}#sel button{border-radius:6px;border-width:1px!important;text-transform:uppercase;letter-spacing:1px}
#sel .names button{width:44%;background:linear-gradient(100deg,#1b4fa0,#0b1730)}#sel .names button.on{background:linear-gradient(100deg,#ff7a1a,#8a2c00)}
#sel .card{position:relative;background:linear-gradient(#34507c,#101624)!important}#sel .card span{position:absolute;bottom:0;left:0;right:0;background:#000c;font-size:13px;padding:2px}
#sel .card.p1{box-shadow:0 0 16px #ff7a1a}#sel .bar [data-a=go]{background:linear-gradient(#ffb02e,#e8601a);color:#111;font-size:20px;padding:10px 46px}</style>`);
drawSelect=()=>{const big=id=>id?`<img class="big" src="${id}_card.png">`:'<div class="big q">?</div>',name=id=>CHARS[id]||'Random';
 sel.innerHTML=`<h1>SELECT YOUR PLAYER</h1><div class="vs">${big(pick.p1)}<b>VS</b>${big(pick.com)}</div>
 <div class="names">${['p1','com'].map(s=>`<button data-s="${s}" class="${pick.side==s?'on':''}">${s=='p1'?'1P':'CPU'} · ${name(pick[s])}</button>`).join('')}</div>
 <div class="grid">${Object.keys(CHARS).map(id=>`<button class="card ${pick.p1==id?'p1':pick.com==id?'com':''}" data-c="${id}"><img src="${id}_card.png" alt=""><span>${CHARS[id]}</span></button>`).join('')}</div>
 <div class="bar"><button data-a="back">Back</button><button data-a="go">Play</button><button data-a="random">Random</button></div>`};
const el=(id,html,parent=document.body)=>{const e=document.createElement('div');e.id=id;e.innerHTML=html;parent.appendChild(e);return e};
const sb=el('sb','<div>OPPONENT<b></b></div><div class="me">YOUR TEAM<b></b></div><div class="sc"></div>');
const dpad=el('dpad','<button data-d="auto">AUTO D</button><button data-d="steal">STEAL</button><button data-d="block">BLOCK</button>',$('hud'));
dpad.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const d=e.target.dataset.d;if(d=='block')doBlock();if(d=='steal')doSteal();if(d=='auto'){auto=!auto;e.target.classList.toggle('on',auto)}});
const oldPoss=endPossession;
endPossession=()=>{if(game.phase=='flight'&&!landed&&game.ball.age<5)return;landed=false;if(!hasDefender())return oldPoss();const made=game.ball.scored,cap=game.mode=='park'?11:21;
 why='';loose=null;plan=null;clock=24;rival.act=me.act=null;rival.stun=me.stun=0;
 const over=game.score>=cap||game.oppScore>=cap;
 if(made&&!over&&!game.over)swapRoles();oldPoss();
 if(!over&&!game.over)flash(made?'Make it, take it':cpu?'Defense!':'Your ball','#ffd23f')};
const oldStart=startMode;startMode=m=>{clock=24;why='';loose=null;landed=false;plan=null;rival.act=me.act=null;rival.stun=me.stun=0;oldStart(m)};
const oldUpdate=update;
update=dt=>{const live=game.mode!='menu';sb.style.display=live&&!selecting?'flex':'none';dpad.style.display=cpu?'':'none';$('hud').classList.toggle('def',cpu);
 const n=sb.querySelectorAll('b'),two=v=>String(v).padStart(2,'0');n[0].textContent=two(game.oppScore);n[1].textContent=two(game.score);sb.lastChild.textContent=Math.ceil(clock);
 oldUpdate(dt);cool=max(0,cool-dt);if(live&&!selecting&&!game.over&&hasDefender())lateBlock();
 if(live&&!selecting&&!game.over){ankles();
  if(loose){if(loose.t<.7&&!cpu){me.vx*=.8;me.vz*=.8}stepLoose(dt)}
  else if(game.phase=='flight'){if(game.ball.age>.3&&game.ball.p[1]<=BR+.06)landed=true;
   if((landed||game.ball.age>5)&&!(game.drive&&game.drive.u<1))endPossession()}}
 if(live&&!selecting&&!game.over&&hasDefender()&&game.phase=='dribble'){clock=max(0,clock-(window.DEV?.on('freezeClock')?0:dt));if(!clock){why='SHOT CLOCK';game.ball.scored=false;endPossession()}}};
// ---------- A random one of your characters in the main menu
const showRandom=()=>{const ids=Object.keys(CHARS),id=ids[random()*ids.length|0];me.character.model=id;loadModel(id)};
const oldMenu=enterMenu;enterMenu=()=>{loose=null;landed=false;oldMenu();showRandom()};showRandom();
})();

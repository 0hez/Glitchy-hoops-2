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
 const d=sub(game.ball.p,[a.x,0,a.z]);if(hypot(d[0],d[2])>2.6)return p;
 const r=dot(d,actorRight(a.yaw)),f=dot(d,actorFwd(a.yaw)),y=game.ball.p[1],act=a.act,i=r>=0?0:1;
 p.h=p.h.map((h,j)=>{const s=j?-1:1,live=[h.w[0]+sin(t*6+j*2)*.09,h.w[1]+sin(t*8+j*3)*.12,h.w[2]+cos(t*5+j)*.08];let w=live,n=h.n;
  if(act&&act.type=='block'){const u=sin(PI*min(1,act.t/.65));w=mix3(live,[clamp(r*.4+s*.14,-.45,.45)*k,clamp(y+.15,1.7*k,2.3*k),clamp(f,.15,.6)],u);n=[0,0,1]}
  else if(j==i){const u=act&&act.type=='steal'?sin(PI*min(1,act.t/.4)):.3;w=mix3(live,[clamp(r,-.7,.7),clamp(y,.55*k,1.7*k),clamp(f,.2,.85)],u)}
  return{...h,w,n}});
 if(act&&act.type=='steal'){const u=sin(PI*min(1,act.t/.4));p.b=[...p.b];p.b[0]+=.08*u;p.b[3]+=.3*u;p.b[5]+=(i?.25:-.25)*u}
 return p};
// ---------- Block and steal
let auto=false,cool=0,cut=0,clock=24,why='';
const near=()=>hypot(rival.x-me.x,rival.z-me.z);
function doBlock(){if(!cpu||cool>0||rival.ankle)return;cool=.8;ai.jump=0;rival.act={type:'block',t:0};const d=game.drive;
 if(d&&d.kind=='dunk'&&!d.done&&d.u>.2&&near()<2.4){d.swat=random()<.5}}
function doSteal(){if(!cpu||cool>0||rival.ankle)return;cool=1.1;rival.act={type:'steal',t:0,tried:false}}
const timed=()=>{const a=rival.act;return cpu&&a&&a.type=='block'&&a.t>.15&&a.t<.45&&near()<1.8};
function swat(){Object.assign(game.ball,{age:0,stage:0,grazed:0,scored:false,locked:false,v:[(random()-.5)*4,-1,3.5]});game.phase='flight';game.celebrate=null;flash('BLOCKED!','#ff5d4a');sfx.floor(8)}
// while you defend, shots are only blocked by your timing, never by chance
function noAuto(fn){const c=contestAmount;contestAmount=()=>min(c(),.72);try{fn()}finally{contestAmount=c}}
const oldRel=release,oldLay=layupRelease,oldSlam=slam,oldPost=posterize;
release=()=>{if(!cpu)return oldRel();if(timed()){const s=game.shot;s.released=true;s.releaseU=meterAt(s.mt);s.result='miss';return swat()}noAuto(oldRel)};
layupRelease=()=>{if(!cpu)return oldLay();if(timed()){game.drive.done=true;return swat()}noAuto(oldLay)};
slam=()=>{const d=game.drive;if(cpu&&d.swat){d.done=true;d.blocked=true;return swat()}oldSlam()};
posterize=()=>{const d=game.drive;if(!cpu)return oldPost();if(d.swat)return;
 if(d.swat===false&&!d.hit&&d.u>=.42&&d.u<=.57){rival.x=me.x+(hoop[0]-me.x)*.3;rival.z=me.z+(hoop[2]-me.z)*.3}oldPost()};
const oldRival=updateRival;
updateRival=dt=>{const a=rival.act;if(a){a.t+=dt;if(a.t>.7)rival.act=null}
 if(cpu&&a&&a.type=='steal'&&!a.tried&&a.t>.16){a.tried=true;
  if(game.phase=='dribble'&&near()<1.15&&game.ball.p[1]<.45){why='STEAL!';sfx.floor(7);return endPossession()}flash('Missed steal')}
 if(!cpu){if(game.phase=='dribble'&&!rival.act&&near()<1.2&&random()<dt*.5)rival.act={type:'steal',t:0,tried:true};return oldRival(dt)}
 if(!auto||rival.rag||rival.ankle)return oldRival(dt);
 const to=norm([hoop[0]-me.x,0,hoop[2]-me.z]),goal=add([me.x,0,me.z],to,.85),v=sub(goal,[rival.x,0,rival.z]),l=len(v),keep=[input.x,input.y];
 const m=l>.08?moveToward(rival,mul(v,min(1,l*2)/l)):{x:0,y:0};input.x=m.x;input.y=m.y;oldRival(dt);[input.x,input.y]=keep};
// ---------- CPU offence: more threes, longer combos
think=dt=>{const I=ai.in=pad();if(game.over)return;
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
#cut{position:fixed;inset:0;z-index:45;color:#fff;font-family:'Big Shoulders Display',Impact,sans-serif;background:#0009;overflow:hidden}#cut:before,#cut:after{content:'';position:absolute;left:0;right:0;height:11%;background:#000}#cut:before{top:0}#cut:after{bottom:0}
#cut img{position:absolute;bottom:11%;height:72%;left:4%;animation:in .5s ease-out}#cut div{position:absolute;right:5%;top:34%;text-align:right;font-size:26px;animation:in2 .5s ease-out}#cut b{display:block;font-size:44px;color:#ffd23f;font-style:italic}
@keyframes in{from{transform:translateX(-120%)}}@keyframes in2{from{transform:translateX(120%)}}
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
const cutEl=el('cut','');cutEl.hidden=true;cutEl.style.display='none';cutEl.onclick=()=>cut=.01;
function playCut(title){const id=me.character.model||'ch01';cut=2.2;cutEl.style.display='';cutEl.hidden=false;
 cutEl.innerHTML=`<img src="${id}_card.png" alt=""><div><b>${title}</b>${cpu?'CPU BALL':'YOUR BALL'} · ${CHARS[id]}<br>${game.score} – ${game.oppScore}</div>`}
const oldPoss=endPossession;
endPossession=()=>{const was=cpu,title=why||(game.ball.scored?'BUCKET':'STOP');why='';oldPoss();clock=24;rival.act=me.act=null;if(cpu!=was&&!game.over)playCut(title)};
const oldStart=startMode;startMode=m=>{clock=24;cut=0;why='';rival.act=me.act=null;cutEl.style.display='none';oldStart(m)};
const oldUpdate=update;
update=dt=>{const live=game.mode!='menu';sb.style.display=live&&!selecting?'flex':'none';dpad.style.display=cpu?'':'none';$('hud').classList.toggle('def',cpu);
 const n=sb.querySelectorAll('b'),two=v=>String(v).padStart(2,'0');n[0].textContent=two(game.oppScore);n[1].textContent=two(game.score);sb.lastChild.textContent=Math.ceil(clock);
 if(cut>0){cut-=dt;if(cut<=0)cutEl.style.display='none';return}
 oldUpdate(dt);cool=max(0,cool-dt);
 if(live&&!selecting&&!game.over&&hasDefender()&&game.phase=='dribble'){clock=max(0,clock-dt);if(!clock){why='SHOT CLOCK';game.ball.scored=false;endPossession()}}};
// ---------- A random one of your characters in the main menu
const showRandom=()=>{const ids=Object.keys(CHARS),id=ids[random()*ids.length|0];me.character.model=id;loadModel(id)};
const oldMenu=enterMenu;enterMenu=()=>{cut=0;cutEl.style.display='none';oldMenu();showRandom()};showRandom();
})();

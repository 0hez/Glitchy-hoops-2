// On-ball defense (ES module). Plugs into the game's own rig and globals: me = ball handler, rival = you when `cpu` is true.
export const DEFENSE_CONFIG={
 lateralSpeed:3.6, accel:11, friction:8, hoopShade:.3,          // slides (m/s, 1/s), 0..1 lean toward the hoop
 clampRadius:.95, clampStrength:.72, ride:1.4, adrenalineDrain:.35, adrenalineRegen:.15,
 bumpMoves:3, bumpWindow:1.6, bumpSteal:.45,                     // dribble spam into your chest
 plantDelta:3.2, stumbleDelta:5.2, plantTime:[.25,.4], stumbleTime:.8, // momentum (velocity gap, m/s)
 contestRadius:1.9, contestCone:70, handsRaise:.18,              // metres, half-angle degrees, seconds
 pumpChance:.18, landRecovery:.6,
 stealRadius:.3, stealReach:.85, stealCooldown:1.1, stealWhiff:.5, foulLimit:3
};
const C=DEFENSE_CONFIG, sat=v=>Math.max(0,Math.min(1,v));

// ---------- pure maths (no game globals, reusable in any engine)
export function slide(v,want,dt){const k=1-Math.exp(-(Math.hypot(want[0],want[1])>.05?C.accel:C.friction)*dt);
 return[v[0]+(want[0]-v[0])*k,v[1]+(want[1]-v[1])*k]}
export function contestPercentage({hand,release,shooter,forward,defender,raise}){
 const dist=sat(1-(Math.hypot(hand[0]-release[0],hand[1]-release[1],hand[2]-release[2])-.25)/C.contestRadius);
 const dx=defender[0]-shooter[0],dz=defender[1]-shooter[1],l=Math.hypot(dx,dz)||1;
 const angle=Math.acos(Math.max(-1,Math.min(1,(dx*forward[0]+dz*forward[1])/l)))*180/Math.PI;
 return Math.round(100*dist*sat((C.contestCone*1.5-angle)/(C.contestCone*.75))*(.3+.7*sat(raise)))}

// ---------- state
const S={held:{d:false,up:false},pad:{d:false,up:false},raise:0,crouch:0,plant:0,stumble:0,land:0,clamp:0,side:1,adr:1,fouls:0,
 pct:0,moves:[],move:'',lastV:0,shot:null,whiff:0,cool:0,steal:null,hand:null};
const active=()=>cpu&&game.mode!=='menu'&&!selecting&&!game.over&&hasDefender()&&!window.v1v1?.();
const intense=()=>active()&&(S.held.d||S.pad.d)&&!rival.rag&&!rival.ankle;
const handsUp=()=>active()&&(S.held.up||S.pad.up)&&!(S.land>0);
const squared=()=>{const dx=rival.x-me.x,dz=rival.z-me.z,hx=hoop[0]-me.x,hz=hoop[2]-me.z;
 return(dx*hx+dz*hz)/((Math.hypot(dx,dz)||1)*(Math.hypot(hx,hz)||1))>.5};

// ---------- hooks used by versus.js
window.DEF={
 intense:()=>intense(),locked:()=>S.land>0||S.stumble>0,
 stance:a=>{a.stanceW=intense()?.52:.48;a.stanceF=.07;return true},
 // returns true when it has moved the defender itself
 move(a,dt,want){
  const held=intense(),busy=S.plant>0||S.stumble>0||S.whiff>0||S.land>0;
  if(!held&&!busy)return false;
  if(held&&hypot(input.x,input.y)>.12){const l=hypot(want[0],want[2]),k=l?Math.min(1,C.lateralSpeed/l):0;want=[want[0]*k,0,want[2]*k]}
  // planting, stumbling or landing: momentum carries on and input is ignored
  const v=busy?[a.vx*Math.exp(-3*dt),a.vz*Math.exp(-3*dt)]:slide([a.vx,a.vz],[want[0],want[2]],dt);
  [a.vx,a.vz]=v;a.x=clamp(a.x+a.vx*dt,-7,7);a.z=clamp(a.z+a.vz*dt,-5,5.2);return true}
};

// ---------- procedural stance, hands-up, stumble and hip-ride, layered on any pose
const rigPose=toRigPose;
toRigPose=(a,pose,jump,yaw,feet)=>{
 const def=a===rival&&active()&&!a.rag&&!a.ankle&&!(a.act&&a.act.type=='block'),off=a===me&&S.clamp>0;
 if(def||off){const k=a.character.dims.k,b=[...pose.b];let h=pose.h;
  if(off){b[3]+=.18*S.clamp;b[4]+=.22*S.clamp*S.side;b[5]+=.55*S.clamp*S.side}
  else{const c=S.crouch,st=sat(S.stumble/C.stumbleTime),r=S.raise;
   b[0]+=.06*k*c+.22*k*st;b[3]+=.04*c+.5*st;b[4]+=.3*st*Math.sin(game.clock*14);
   h=h.map((q,i)=>{const s=i?-1:1;let w=q.w,f=q.f;
    if(c>0){w=mix3(w,[s*.46*k,i?1.02*k:1.44*k,.34],c);f=norm(mix3(f,i?[-.12,.04,1]:[.04,.8,.4],c))}
    if(r>0){w=mix3(w,[s*.3*k,1.88*k,.3],r);f=norm(mix3(f,[0,1,.12],r))}
    return{...q,w,f,pole:q.pole||(i?[.95,-.55,.25]:[-.9,-.4,.4])}})}
  pose={b,h}}
 const out=rigPose(a,pose,jump,yaw,feet);
 if(def){const w=out.arms.map(m=>[m.wrist[0],m.wrist[1]+jump+.1,m.wrist[2]]);S.hand=w[0][1]>w[1][1]?w[0]:w[1]}
 return out};

// ---------- contest feeds the game's shot odds
const oldContest=contestAmount;
contestAmount=()=>{if(!active())return oldContest();if(!S.hand||S.land>0||S.stumble>0||rival.ankle)return 0;
 const f=actorFwd(me.yaw),up=Math.max(S.raise,ai.jump<1?sin(PI*ai.jump):0);
 return S.pct/100*(up>0?1:.6)};
const measure=()=>{const f=actorFwd(me.yaw);S.pct=S.hand&&!(S.land>0)?contestPercentage({hand:S.hand,release:game.ball.p,shooter:[me.x,me.z],forward:[f[0],f[2]],
 defender:[rival.x,rival.z],raise:Math.max(S.raise,ai.jump<1?sin(PI*ai.jump):0)}):0};

// ---------- block, steal
const oldBlock=window.doBlock;
window.doBlock=()=>{if(window.DEF.locked())return;const before=ai.jump;oldBlock();
 if(cpu&&ai.jump===0&&before!==0){const dx=me.x-rival.x,dz=me.z-rival.z,g=hypot(dx,dz)||1;rival.vx+=dx/g*1.6;rival.vz+=dz/g*1.6}};
window.doSteal=()=>{if(!active()){return}if(S.cool>0||rival.ankle||rival.stun>0||game.phase!=='dribble')return;
 S.cool=C.stealCooldown;rival.act={type:'steal',t:0,tried:true};S.steal={t:0}};
function resolveSteal(){
 // swipe from the chest toward the hand holding the ball; strict sphere against sphere
 const b=game.ball.p,dx=b[0]-rival.x,dz=b[2]-rival.z,g=hypot(dx,dz)||1,r=Math.min(g,C.stealReach);
 const gap=hypot(rival.x+dx/g*r-b[0],rival.z+dz/g*r-b[2],clamp(b[1],.4,1.2)-b[1]);
 if(gap<C.stealRadius+BR){knockLoose();return}
 S.whiff=C.stealWhiff;rival.vx+=dx/g*2.2;rival.vz+=dz/g*2.2;
 if(++S.fouls>=C.foulLimit){S.fouls=0;S.whiff=1;flash('Reach-in foul!','#ff5d4a')}else flash('Reached!','#ff5d4a')}

// ---------- clamps replace the old random bump while you sit in Intense-D
function clampStep(dt){
 S.clamp=Math.max(0,S.clamp-dt*4);S.adr=sat(S.adr+C.adrenalineRegen*dt);
 if(!intense()||S.plant>0||S.stumble>0||S.whiff>0||game.phase!=='dribble')return;
 const gx=rival.x-me.x,gz=rival.z-me.z,g=hypot(gx,gz);if(g>C.clampRadius||g<.01||!squared())return;
 const nx=gx/g,nz=gz/g,into=me.vx*nx+me.vz*nz;if(into<.3)return;
 const along=me.vx*-nz+me.vz*nx;S.side=along<0?-1:1;S.clamp=1;me.burst=null;
 // remove most of the forward speed, turn some of it into a sideways ride
 const cut=into*C.clampStrength*(1.2-.2*S.adr),ride=C.ride*S.side*S.adr;
 me.vx+=-nx*cut+(-nz*ride-me.vx*.2)*Math.min(1,dt*6);me.vz+=-nz*cut+(nx*ride-me.vz*.2)*Math.min(1,dt*6);
 S.adr=sat(S.adr-C.adrenalineDrain*dt)}
function bumpSteal(){
 const name=game.handler.name;if(name===S.move)return;S.move=name;
 if(name==='cycle'||S.clamp<.5)return;
 S.moves=S.moves.filter(t=>game.clock-t<C.bumpWindow);S.moves.push(game.clock);
 if(S.moves.length<C.bumpMoves)return;S.moves=[];
 const b=game.ball.p;if(hypot(b[0]-rival.x,b[2]-rival.z)<.8&&Math.random()<C.bumpSteal)knockLoose()}

// ---------- momentum: a sharp cut against the way you're travelling
function momentum(){
 const hx=hoop[0]-me.x,hz=hoop[2]-me.z,l=hypot(hx,hz)||1,sx=-hz/l,sz=hx/l;
 const off=me.vx*sx+me.vz*sz,def=rival.vx*sx+rival.vz*sz,cut=Math.abs(off)>1.4&&(off*S.lastV<0||Math.abs(off-S.lastV)>2);
 if(Math.abs(off)>.5||game.handler.name!=='cycle')S.lastV=off;
 if(!cut||off*def>=0||S.plant>0||S.stumble>0||hypot(rival.x-me.x,rival.z-me.z)>2.2)return;
 const delta=Math.abs(off-def);
 if(delta>C.stumbleDelta){S.stumble=C.stumbleTime;S.clamp=0;flash('Ankle breaker','#ffd23f')}
 else if(delta>C.plantDelta)S.plant=C.plantTime[0]+Math.random()*(C.plantTime[1]-C.plantTime[0])}

const oldRival=updateRival;
updateRival=dt=>{
 if(!active()){S.clamp=S.plant=S.stumble=S.land=S.whiff=S.crouch=S.raise=S.pct=0;S.steal=S.shot=null;return oldRival(dt)}
 for(const k of['plant','stumble','land','whiff','cool'])S[k]=Math.max(0,S[k]-dt);
 S.crouch+=((intense()?1:0)-S.crouch)*Math.min(1,dt*12);
 S.raise=sat(S.raise+(handsUp()?dt:-dt)/C.handsRaise);
 // CPU pump fake: pull the ball down early; if you left your feet you're stuck until you land
 const s=game.shot;
 if(s&&s!==S.shot){S.shot=s;s.fake=Math.random()<C.pumpChance}
 if(s?.fake&&!s.released&&s.mt>.2){if(ai.jump<1)S.land=C.landRecovery;game.shot=null;game.phase='dribble';game.meter=null;game.handler.reset(1);ai.t=0;flash('Pump fake','#ffd23f')}
 if(S.steal&&(S.steal.t+=dt)>.16){S.steal=null;if(game.phase==='dribble')resolveSteal()}
 oldRival(dt);
 // chest to the ball handler, shaded toward the hoop to take away the drive
 if(intense()){const hx=hoop[0]-me.x,hz=hoop[2]-me.z,l=hypot(hx,hz)||1,tx=me.x+hx/l*C.hoopShade-rival.x,tz=me.z+hz/l*C.hoopShade-rival.z;rival.yaw=Math.atan2(tx,tz)}
 momentum();clampStep(dt);bumpSteal();measure()};

// ---------- touch buttons, keyboard, gamepad
document.head.insertAdjacentHTML('beforeend',`<style>#dpadx{position:fixed;z-index:26;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:grid;grid-template-columns:repeat(3,76px);gap:8px}#dpadx[hidden]{display:none}
#dpadx button{height:76px;border-radius:50%;border:2px solid #fff8;background:#000b;color:#fff;font:800 14px system-ui;touch-action:none;user-select:none;-webkit-user-select:none}#dpadx button:active{background:#e0243a}
body.ondef #pad{visibility:hidden}#dinfo{position:fixed;z-index:26;left:50%;translate:-50%;top:calc(env(safe-area-inset-top,0px) + 96px);color:#fff;font:800 13px system-ui;text-shadow:0 1px 3px #000;white-space:nowrap}</style>`);
const info=el('div',{id:'dinfo',hidden:true});
const button=(label,down,up)=>{const b=el('button',{type:'button',textContent:label});
 b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();b.setPointerCapture(e.pointerId);down()};b.onpointerup=b.onpointercancel=()=>up?.();b.oncontextmenu=e=>e.preventDefault();return b};
let tapAt=0;
const bar=el('div',{id:'dpadx',hidden:true},
 button('Intense-D',()=>S.held.d=true,()=>S.held.d=false),
 button('Hands / Block',()=>{tapAt=performance.now();S.held.up=true},()=>{S.held.up=false;if(performance.now()-tapAt<200)window.doBlock()}),
 button('Steal',()=>window.doSteal()));
document.body.append(bar,info);
for(const[type,on]of[['keydown',true],['keyup',false]])addEventListener(type,e=>{
 if(e.code==='ShiftLeft')S.held.d=on;if(e.code==='KeyH')S.held.up=on;if(on&&!e.repeat&&cpu){if(e.code==='KeyE')window.doSteal();if(e.code==='KeyB')window.doBlock()}});
addEventListener('blur',()=>{S.held.d=S.held.up=false});
(function poll(){requestAnimationFrame(poll);
 const g=[...(navigator.getGamepads?.()||[])].find(p=>p?.connected);
 S.pad.d=!!g&&g.buttons[6]?.value>.35;S.pad.up=!!g&&!!g.buttons[3]?.pressed; // L2/LT, Y/triangle
 const on=active();if(bar.hidden===on){bar.hidden=info.hidden=!on;document.body.classList.toggle('ondef',on);if(!on)S.held.d=S.held.up=false}
 if(on){const text=`Contest ${S.pct}% · CPU energy ${Math.round(S.adr*100)}% · Fouls ${S.fouls}/${C.foulLimit}`;if(info.textContent!==text)info.textContent=text}})();

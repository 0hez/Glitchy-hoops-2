'use strict';
// Smarter CPUs, adjustable defense, park/career VC, REP rewards and park rides.
(()=>{
const clip=(v,a,b)=>Math.max(a,Math.min(b,v)),get=k=>{try{return localStorage.getItem(k)}catch{}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const skill=()=>window.career?window.cpuSkill||0:clip(((window.DIFF?.speed||1.1)-.9)*2.5,0,1);
// ---------- CPU: takes open looks, attacks open lanes, dribbles to get free, misses more when you jump
const brain=think;think=dt=>{brain(dt);if(game.over)return;const I=ai.in,k=skill(),s=game.shot,gx=rival.x-me.x,gz=rival.z-me.z,gap=Math.hypot(gx,gz);
 if(s){if(!s.released&&ai.jump<.9&&gap<2.2){if(s.jumped==null)s.jumped=Math.random()<.9-.4*k;if(s.jumped){ai.rel=METER_T*.55;I.shoot=(s.mt||0)<ai.rel}}return}
 if(game.phase!='dribble'||ai.jump<1)return;
 const hx=hoop[0]-me.x,hz=hoop[2]-me.z,d=Math.hypot(hx,hz)||1,fx=hx/d,fz=hz/d,along=gx*fx+gz*fz,off=gx*fz-gz*fx;
 if(d>6.6&&d<8.3&&ai.t>.8&&gap>2.6-1.2*k){I.shoot=true;return}
 const lane=along<0||along>d||Math.abs(off)>1.7-.7*k;
 if(lane&&ai.t>1.3-k){Object.assign(I,moveToward(me,[fx,0,fz]),{queue:null,sizeUp:false});if(d<3.3){if(!ai.tried){I.dunk=true;ai.tried=true}else I.shoot=true}return}
 if(gap<1.8&&ai.t>(ai.move||.6)&&game.handler.name=='cycle'&&!game.handler.queue.length){ai.move=ai.t+1.1-.5*k;
  const away=off>0?-1:1,m=[['cross','snatch'],['between','behind'],['hesi','cross'],['behind','cross']][Math.random()*4|0];
  game.handler.queue=[m[0]];game.sizeQueue=m.slice(1);ai.spot=[clip(me.x+fz*away*2.4+fx,-7,7),0,clip(me.z-fx*away*2.4+fz,-4,5)]}};
// ---------- defense: smoothed joystick, adjustable speed
let sens=+get('ghh-def')||1,sx=0,sy=0;
const guard=updateRival;updateRival=dt=>{if(!cpu||rival.rag)return guard(dt);const x=input.x,y=input.y,a=Math.min(1,dt*14);
 sx+=(x-sx)*a;sy+=(y-sy)*a;input.x=sx*sens;input.y=sy*sens;try{guard(dt)}finally{input.x=x;input.y=y}};
const slide=el('label',{id:'defs',hidden:true},'Defense speed',el('input',{type:'range',min:.7,max:1.5,step:.05,value:sens,oninput:e=>{sens=+e.target.value;put('ghh-def',sens)}}));
// ---------- VC: in My Career and park 1v1s only your made threes pay, 3 VC each
const paid=()=>window.career||game.mode=='park'&&document.body.classList.contains('inpark');
const events=onBallEvents;onBallEvents=ev=>{const s=game.score,vc=profile.vc,on=paid();events(ev);const three=!cpu&&game.score-s==3;
 if(on){profile.vc=vc+(three?3:0);saveProfile()}
 if(three&&owns(4)&&window.backflipMove?.on()&&!window.flipping?.())window.startFlip()};
const end=endGame;endGame=(w,t)=>{const vc=profile.vc,on=paid();end(w,t);if(on){profile.vc=vc;saveProfile();header()}};
// ---------- REP rewards
const R=window.REWARDS=['Starting level','250 VC','500 VC','1,000 VC + Backflip','2,000 VC + Gold backpack','4,000 VC + Scooter','8,000 VC + Gold scooter','16,000 VC + Jetpack'];
const owns=n=>window.myLevel()>=n;
try{if(localStorage.getItem('ghh-pack')=='pack')localStorage.setItem('ghh-pack','')}catch{}
const flip=window.startFlip;window.startFlip=()=>{if(!cpu&&owns(4)&&window.backflipMove?.on())flip()};
const css=document.createElement('style');css.textContent=`#rank{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:radial-gradient(#2140a8,#05060c 70%);color:#fff;font:900 italic 30px system-ui;text-align:center;padding:20px}
#rank>div{width:min(340px,90vw);animation:pop .8s cubic-bezier(.2,1.6,.4,1)}#rank button{font:800 16px system-ui;padding:12px 30px;border-radius:24px;border:0;background:#fff;color:#111}@keyframes pop{from{scale:.1;rotate:-14deg;opacity:0}}
#rides,#defs{position:fixed;left:8px;top:calc(env(safe-area-inset-top,0px) + 180px);z-index:31;display:flex;flex-direction:column;gap:6px;color:#fff;font:800 11px system-ui}#rides[hidden],#defs[hidden]{display:none}#rides button{padding:9px;border-radius:12px;border:2px solid #fff8;background:#000b;color:#fff;font:inherit}`;document.head.append(css);
setInterval(()=>{if($('rank')||game.mode!='menu'&&game.mode!='mypark'&&!game.over)return;
 const had=+get('ghh-claim')||1,lv=had+1;if(window.myLevel()<lv)return;
 put('ghh-claim',lv);profile.vc+=250*2**(lv-2);saveProfile();header();
 const art=el('div');art.innerHTML=window.banSVG('REP UP!',lv,'up'+lv);
 const o=el('div',{id:'rank'},'RANK UP',art,el('span',{textContent:R[lv-1]}),el('button',{type:'button',textContent:'Collect',onclick:()=>o.remove()}));document.body.append(o);sfx.green()},700);
// ---------- scooter, jetpack, backpack
let ride='';
const toggle=(id,t)=>el('button',{type:'button',textContent:t,onclick:()=>ride=ride==id?'':id});
const sc=toggle('scooter','🛴 Scooter'),jet=toggle('jet','🚀 Jetpack'),rides=el('div',{id:'rides',hidden:true},sc,jet);document.body.append(rides,slide);
const upd=update;update=dt=>{const x=me.x,z=me.z;upd(dt);
 const park=game.mode=='mypark'&&!document.body.classList.contains('mycourt');
 sc.hidden=!owns(6);jet.hidden=!owns(8);rides.hidden=!park||!owns(6);slide.hidden=!cpu||game.mode=='menu';
 if(park&&$('dpad'))$('dpad').style.display='none';
 if(!park){ride='';return}if(!ride)return;
 const dx=me.x-x,dz=me.z-z,boost=ride=='jet'?1.8:1.4;if(Math.hypot(dx,dz)<1){me.x+=dx*boost;me.z+=dz*boost}
 const D=me.character.dims,v=[me.vx,me.vz];me.vx=me.vz=0;stepFeet(me.feet,me,D,1,[],null);
 me.J=solveSkeleton(D,toRigPose(me,relaxedPose(D.k,0,game.clock),0,0,me.feet));[me.vx,me.vz]=v;
 const h=ride=='jet'?1.4+Math.sin(game.clock*3)*.1:.14;
 if(me.J.bones)for(let i=13;i<me.J.bones.length;i+=16)me.J.bones[i]+=h};
const world=drawWorld;drawWorld=(c,s)=>{world(c,s);if(game.mode=='menu'||cpu||!ride&&!owns(2))return;
 obj.use({VP:c.VP,eye:c.eye,ball:s.ball,pl:s.a,pl2:s.b});
 const F=actorFwd(me.yaw),Rt=actorRight(me.yaw),m=[...Rt,0,1,0,...F],k=me.character.dims.k,h=ride=='jet'?1.4:ride?.14:0;
 const box=(side,y,f,w,t,l,col)=>drawObj(cube,[me.x+Rt[0]*side+F[0]*f,y,me.z+Rt[2]*side+F[2]*f],[w,t,l],6,m,col);
 const gold=[.9,.62,.08],dark=[.03,.03,.04];
 if(owns(5))box(0,1.25*k+h,-.24,.34,.42,.16,gold);
 if(ride=='scooter'){const col=owns(7)?gold:[.6,.03,.04];box(0,.13,.05,.17,.05,.85,col);box(0,.09,.52,.07,.18,.18,dark);box(0,.09,-.4,.07,.18,.18,dark);box(0,.62,.5,.05,1,.05,col);box(0,1.12,.5,.55,.05,.05,dark)}
 if(ride=='jet')for(const side of[-.14,.14]){box(side,1.2*k+h,-.34,.13,.5,.13,[.5,.52,.56]);box(side,.85*k+h,-.34,.09,.22+Math.random()*.15,.09,[1,.45,.03])}};
})();

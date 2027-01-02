'use strict';
// Every park court has two CPUs playing each other. When a real player takes a court (shootaround or
// CPU 1v1) the CPUs there step aside and everyone sees that player instead. Also draws what other
// players are doing, turned the same way as the court they are on.
(()=>{
const games=new Map(),ANIM=()=>defaultProfile().animations;let last=performance.now(),built=0;
const spin=(x,z,a)=>[x*Math.cos(a)+z*Math.sin(a),z*Math.cos(a)-x*Math.sin(a)];
// how a court whose centre is `at` sits in the space the camera is drawing right now
function view(at){
 const courts=window.parkApi.C,off=window.parkInfo().off,walking=game.mode=='mypark';
 const angle=c=>window.parkAngle(Math.max(0,courts.findIndex(q=>q[1]==c[0]&&q[2]==c[1])));
 const th0=walking?0:angle(off),a=angle(at)-th0,[tx,tz]=spin(at[0]-off[0],at[1]-off[1],-th0);
 return{point(p){const[x,z]=spin(p[0],p[2],a);return[x+tx,p[1],z+tz]},
  bones(b){const m=Float32Array.from(b);for(let i=0;i<240;i+=4){const x=m[i],z=m[i+2],[u,v]=spin(x,z,a);m[i]=u;m[i+2]=v;if(i%16==12){m[i]+=tx;m[i+2]+=tz}}return m}}}
window.courtView=view;
// ---------- the CPU games
const MOVES=['cross','between','behind','hesi','snatch'];let made=0;
const BASE=['hoop','bucket','swish','dime','handlez','splash','rim','clutch','ankle','jelly'],END=['er','x','J','Kid','szn','god'];
function actor(x,z){const n=made++,styles=Object.keys(DATA.anims.dribbleStyle),m=i=>MOVES[(n+i)%5];const prof=window.randomFit(true),character=createCharacter();character.build(prof);
 return{name:'CPU',lv:1+n*3%8,style:styles[n%styles.length],moves:[m(0),m(1+(n/5|0)%4),m(3+(n/20|0)%2)],air:0,x,z,vx:0,vz:0,yaw:PI,stanceW:0,stanceF:0,character,handler:createHandler(),feet:createFeet(x,z),blender:createBlender(),J:null}}
const spot=()=>[Math.random()*8-4,Math.random()*3+.2];
const rnd=(a,b)=>a+Math.random()*(b-a),rimD=a=>Math.hypot(a.x-hoop[0],a.z-hoop[2]);
function plan(g){const r=Math.random();g.kind=r<.4?'dunk':r<.75?'three':'mid';g.state='dribble';g.t=0;g.next=.3;g.cut=0;g.burst=0;g.final=0;g.d=null;g.go=rnd(3.5,6.5);
 g.to=g.kind=='three'?[rnd(-4,4),rnd(1.4,3.2)]:g.kind=='dunk'?[rnd(-2,2),rnd(-1,.5)]:spot()}
function newGame(){const g={p:[actor(0,1.5),actor(0,-.3)],o:Math.random()<.5?0:1,ball:[0,1,0],clock:Math.random()*9,swish:0};plan(g);return g}
function move(a,x,z,top,dt){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)||1,s=Math.min(top,d*3),k=Math.min(1,dt*8);
 a.vx+=(dx/d*s-a.vx)*k;a.vz+=(dz/d*s-a.vz)*k;a.x+=a.vx*dt;a.z+=a.vz*dt}
function solve(a,pose,jump,dt,events,air,legs){const D=a.character.dims;stepFeet(a.feet,a,D,dt,events,air);if(legs)placeLegs(a,D,legs,jump);a.J=solveSkeleton(D,toRigPose(a,pose,jump,0,a.feet))}
const local=(a,p)=>{const d=sub(p,[a.x,0,a.z]);return[dot(d,actorRight(a.yaw)),p[1],dot(d,actorFwd(a.yaw))]};
function step(g,dt){
 const A=g.p[g.o],B=g.p[1-g.o],D=A.character.dims;g.t+=dt;g.clock+=dt;g.swish=Math.max(0,g.swish-dt);
 const face=Math.atan2(hoop[0]-A.x,hoop[2]-A.z);
 if(g.state=='dribble'){
  const gap=Math.hypot(A.x-B.x,A.z-B.z),set=g.t>g.go-1;
  if(set&&!g.final){g.final=1;g.to=g.kind=='three'?[rnd(-4.5,4.5),rnd(2,3.3)]:g.kind=='dunk'?[rnd(-2,2),rnd(-1,.5)]:spot()}
  else if(!set&&g.t>g.cut){g.cut=g.t+rnd(.6,1.2);g.to=[0,1,2,3,4].map(()=>[rnd(-5,5),rnd(-1.5,3.3)]).sort((p,q)=>Math.hypot(q[0]-B.x,q[1]-B.z)-Math.hypot(p[0]-B.x,p[1]-B.z))[0]}
  A.yaw=face;move(A,g.to[0],g.to[1],g.t<g.burst?5:3.3,dt);
  if(g.t>g.next&&!set&&A.handler.name=='cycle'){g.next=g.t+rnd(.6,1.3);g.burst=g.t+.8;A.handler.queue=A.moves.slice(0,1+Math.random()*3|0);A.moves.push(A.moves.shift())}
  const r=A.handler.step(dt,A,D.k,DATA.anims.dribbleStyle[A.style]);g.ball=[...A.handler.world];
  solve(A,A.blender.apply('dribble'+A.handler.count,r.pose,dt),0,dt,r.events,null);
  if(g.t>g.go&&A.handler.name=='cycle'&&(gap>1.2||g.t>g.go+1.5)){g.from=local(A,g.ball);g.t=0;g.rel=null;
   if(g.kind=='dunk'){g.state='dunk';g.start=[A.x,A.z];g.contact=Math.random()<.5;g.d={start:[A.x,A.z],side3:Math.random()<.5?-1:1,fallIn:null};const n=Object.keys(DUNKS);g.dunk=n[Math.random()*n.length|0]}
   else{g.state='shot';g.st=shotStyle(ANIM())}}
 }else if(g.state=='dunk'){
  const u=Math.min(1,g.t/1.5),m=smooth(u/SLAM);A.yaw=face;A.vx=A.vz=0;A.x=mix(g.start[0],hoop[0],m);A.z=mix(g.start[1],hoop[2]+.5,m);
  const keep=dunkYaw,f=dunkFrame(g.dunk,D,u,g.from,false);A.yaw+=dunkYaw;dunkYaw=keep;
  const d=g.d;let pose=f.pose;d.u=u;d.jump=f.jump;
  if(g.hit){const k=Math.max(0,Math.min(1,(u-d.uHit)/Math.max(.08,SLAM-d.uHit))),r=k<.35?Math.sin(k/.35*PI/2):Math.max(0,1-(k-.35)/.65);pose={...pose,b:pose.b.slice()};pose.b[3]-=.32*r;if(d.fell)d.push=Math.min(.9,(d.push||0)+dt*6);A.z+=.42*r+(d.push||0)}
  solve(A,A.blender.apply('dunk',pose,dt),f.jump,dt,[],f.jump>.03?f.jump:null,f.legs);
  if(u<SLAM+.03)g.ball=toWorld(A,f.ball);
  else{if(!g.rel){g.rel=1;g.swish=.6}g.ball=[hoop[0],Math.max(BR,g.ball[1]-6*dt),hoop[2]]}
  if(g.contact&&!B.ankle&&!g.hit&&u>.45){g.hit=1;d.uHit=u}
  if(d.fell===undefined&&g.hit&&u>=SLAM)d.fallIn=0;
  if(g.t>2.3&&!B.rag&&!(g.hit&&!d.fell))next(g,true)
 }else if(g.state=='flip'){
  const limbs=(D.parts||(D.parts=bodyParts(D))).limbs;A.J={bones:poseFbx(D,limbs,A.yaw,A.x,A.z,g.t).out};
  const R=g.rel,s=(g.fly+g.t)/1.1,v=s-1;g.ball=s<1?mix3(R.p,hoop,s):[hoop[0],Math.max(BR,hoop[1]-20*v*v),hoop[2]];if(s<1)g.ball[1]+=6*s*(1-s);else if(!R.in){R.in=1;g.swish=.6}
  if(g.t>=FLIP.dur){A.feet=createFeet(A.x,A.z);next(g,true)}
 }else{
  A.vx*=.8;A.vz*=.8;A.yaw=face;
  const u=Math.min(1,g.t/g.st.len),f=shotFrame(g.st,D,u,g.from);
  solve(A,A.blender.apply('shot',f.pose,dt),f.jump,dt,[],u>.36&&u<.88?f.jump:null,f.legs);
  if(u<.66)g.ball=toWorld(A,f.ball);
  else{if(!g.rel){g.made=Math.random()<.55;g.three=rimD(A)>6.6;g.rel={p:g.ball,at:g.t,to:g.made?hoop:[hoop[0]+(Math.random()<.5?-.3:.3),hoop[1],hoop[2]+.2]}}
   const s=(g.t-g.rel.at)/1.1,R=g.rel;
   if(g.made&&g.t-R.at>.12){g.fly=g.t-R.at;g.state='flip';g.t=0;return}
   if(s<1){g.ball=mix3(R.p,R.to,s);g.ball[1]+=6*s*(1-s)}
   else{const v=s-1;g.ball=[R.to[0],Math.max(BR,R.to[1]-20*v*v),R.to[2]+(g.made?0:2*v)];if(g.made&&!R.in){R.in=1;g.swish=.6}
    if(v>.9)next(g,g.made)}}}
 // defender stays between the ball and the rim; on a contact dunk he meets it and goes down
 const d=g.d;if(g.hit&&!d.fell){hangStep(dt,B.character.dims,B,A,d,g.ball);return}
 if(B.rag){ragdollStep(dt,B.character.dims,B,A,d);return}
 if(B.ankle){stepAnkle(B,B.character.dims,dt);return}
 if(g.state=='flip')apart(A,B);
 const S=g.seen||(g.seen=[A.x,A.z]),lag=Math.min(1,dt*2.4);S[0]+=(A.x-S[0])*lag;S[1]+=(A.z-S[1])*lag;
 const dx=hoop[0]-A.x,dz=hoop[2]-A.z,l=Math.hypot(dx,dz)||1,gap=Math.min(1,l*.5),meet=g.state=='dunk'&&g.contact;
 move(B,meet?hoop[0]:S[0]+dx/l*gap,meet?hoop[2]+.9:S[1]+dz/l*gap,g.state=='flip'?0:2.8,dt);B.yaw=Math.atan2(A.x-B.x,A.z-B.z);
 if(!g.hit)apart(A,B);
 const up=g.state=='shot'?Math.sin(Math.min(1,g.t/g.st.len)*PI):meet?Math.sin(Math.min(1,g.t/1.5)*PI):0,jump=up>.6?(up-.6)*.9:0;
 solve(B,B.blender.apply('guard',defensePose(B.character.dims.k,g.clock,up),dt),jump,dt,[],jump>.03?jump:null)}
function apart(A,B,gap=.7){const x=B.x-A.x,z=B.z-A.z,d=Math.hypot(x,z);if(d>=gap)return;const n=d>.001?[x/d,z/d]:[0,-1];B.x=A.x+n[0]*gap;B.z=A.z+n[1]*gap}
function next(g,scored){const A=g.p[g.o];if(!scored)g.o=1-g.o;g.seen=null;g.hit=0;g.p[g.o].handler.reset(1);A.handler.reset(1);plan(g)}
// a net under every rim, batched into one draw; it flares when a basket drops
const rest=(()=>{const n=createNet();return n.lines.flat().map(i=>Array.from(n.pts[i].p))})();
function drawNets(cam,map,off){const out=[],walking=game.mode=='mypark';
 for(const c of window.parkApi.C){if(!walking&&c[1]==off[0]&&c[2]==off[1])continue;
  const V=view([c[1],c[2]]),w=games.get(map+':'+c[0])?.swish||0,f=Math.sin(w*20)*w*.35;
  for(const p of rest){const low=(hoop[1]-p[1])/.44;out.push(...V.point([hoop[0]+(p[0]-hoop[0])*(1+f*low),p[1]-Math.abs(f)*.15*low,hoop[2]+(p[2]-hoop[2])*(1+f*low)]),.96,.96,.98,.9)}}
 drawStrips(cam,out,gl.LINES,false)}
// someone standing around
function stand(x,z,yaw){const a=actor(x,z);return Object.assign(a,{yaw,phase:Math.random(),since:1})}
// idle breathing, refreshed 10 times a second to stay cheap
function idle(a,dt){a.since+=dt;if(!a.bones||a.since>=.1){a.bones=window.parkPose(a,Math.min(a.since,.2));a.since=Math.random()*.02}return a.bones}
window.walkable=(x,z)=>{const[x0,x1,z0,z1]=window.parkApi.B;return x>x0&&x<x1&&z>z0&&z<z1&&!onCourt(x,z)};
// wander: pick a spot off the courts, stroll there, pick another
function roam(a,dt){let g=a.goal;const far=g&&Math.hypot(g[0]-a.x,g[1]-a.z);
 if(!g||far<.4){g=a.goal=free()}
 const d=Math.hypot(g[0]-a.x,g[1]-a.z)||1,v=a.gs?.hits?.7:1.1,x=a.x+(g[0]-a.x)/d*v*dt,z=a.z+(g[1]-a.z)/d*v*dt;
 if(onCourt(x,z)&&!onCourt(a.x,a.z)){a.goal=null;a.vx=a.vz=0}else{a.vx=(x-a.x)/(dt||1);a.vz=(z-a.z)/(dt||1);a.x=x;a.z=z;if(dt)a.yaw=Math.atan2(a.vx,a.vz)}
 return a.bones=window.parkPose(a,dt)}
// ---------- which courts have a real player on them
function taken(){
 const set=new Set(),key=c=>c[0]+','+c[1],{map,off}=window.parkInfo(),now=performance.now();
 if(game.mode!='mypark')set.add(key(off));
 for(const o of window.netInfo?.().others.values()||[]){const s=o.s;if(!s?.j||!s.o||s.map!=map||now-o.seen>3000)continue;
  if(s.n!==o.n){o.n=s.n;o.nAt=now}
  if(now-o.nAt<4000)set.add(key(s.o))} // a frozen phone gives the court back to the CPUs
 return set}
window.courtTaken=taken;
// ---------- courts you've cleared of CPUs (remembered on this device)
let cleared={};try{cleared=JSON.parse(localStorage.getItem('ghh-clear'))||{}}catch{}
const courtId=i=>window.parkApi.map+':'+window.parkApi.C[i]?.[0];
window.courtCleared=i=>!!cleared[courtId(i)];
const boss=()=>{try{return!!localStorage.getItem('ghh-admin')}catch{return false}};
let shared=null;
// players see only what the owner put there; with nothing published there are no computer people at all
const hidden=id=>boss()?!!cleared[id]:!shared||!!shared.cleared?.[id];
const share=()=>{if(boss()&&window.net?.ready())window.net.send({t:'admin',key:localStorage.getItem('ghh-admin'),cmd:'npc',npc:{n:want,cleared}})};
window.nearCourt=()=>{if(game.mode!='mypark'||selecting||document.body.classList.contains('mycourt'))return -1;
 let best=-1,d=13;window.parkApi.C.forEach((c,i)=>{const q=Math.hypot(me.x-c[1],me.z-c[2]);if(q<d){d=q;best=i}});return best};
window.clearCourt=i=>{if(i!==window.nearCourt()){flash('Walk closer to that court first');return}const id=courtId(i);if(cleared[id])delete cleared[id];else{cleared[id]=1}setTimeout(share);try{localStorage.setItem('ghh-clear',JSON.stringify(cleared))}catch{}};
// ---------- people hanging around and strolling the park
const MAX=16,walkers=[];window.npcList=()=>walkers;let want=6,walkMap='';try{const n=localStorage.getItem('ghh-npcs');if(n!=null&&localStorage.getItem('ghh-admin'))want=Math.min(MAX,Math.max(0,+n||0))}catch{}
const onCourt=(x,z)=>window.parkApi.C.find(c=>Math.abs(x-c[1])<8.3&&Math.abs(z-c[2])<8.8);
function free(){const[x0,x1,z0,z1]=window.parkApi.B;for(let i=0;i<60;i++){const x=x0+1+Math.random()*(x1-x0-2),z=z0+1+Math.random()*(z1-z0-2);if(!onCourt(x,z))return[x,z]}return[x0+1,z0+1]}
let anchors=[];
const home=()=>window.parkApi.map=='city'?[10.5,42]:[-7.5,16];
function place(i){const g=i/3|0,turn=i%3*2.1+g,[hx,hz]=home();
 if(!anchors[g])for(let n=0;n<200;n++){const r=3+n*.06,x=hx+rnd(-r,r),z=hz+rnd(-r,r);
  if(!onCourt(x-1.2,z)&&!onCourt(x+1.2,z)&&Math.hypot(x-hx,z-hz)>2.5&&anchors.every(a=>!a||Math.hypot(a[0]-x,a[1]-z)>2.6)){anchors[g]=[x,z];break}}
 const c=anchors[g]||[hx,hz];return[c[0]+Math.sin(turn)*1.1,c[1]+Math.cos(turn)*1.1,turn+PI]}
function walker(i){const[x,z,yaw]=place(i);return stand(x,z,yaw)}
const bans=new Map();
function banner(a,cam,at){let e=bans.get(a);if(!e){e=el('div',{style:'position:fixed;left:0;top:0;width:84px;z-index:18;pointer-events:none;translate:-50% 0'});document.body.append(e);bans.set(a,e);window.setBan?.(e,a.name,a.lv);const v=e.querySelector('svg');if(v){v.style.width='100%';v.style.height='auto'}}
 const p=cam.project(at);e.hidden=!p||Math.hypot(at[0]-cam.eye[0],at[2]-cam.eye[2])>22;if(p){e.style.left=p[0]+'px';e.style.top=p[1]+'px'}e.seen=performance.now()}
setInterval(()=>{for(const e of bans.values())if(performance.now()-e.seen>300)e.hidden=true},200);
function drawWalkers(cam,dt,now){
 const{map,off}=window.parkInfo(),courts=window.parkApi.C;
 if(walkMap!=map){walkMap=map;anchors=[];walkers.forEach((a,i)=>{const[x,z,yaw]=place(i);Object.assign(a,{x,z,yaw,bones:null,goal:null,gs:null,feet:createFeet(x,z)})});
  for(const[id,g]of games)if(!id.startsWith(map+':')){g.p.forEach(a=>a.character.dispose());games.delete(id)}}
 while(walkers.length>want)walkers.pop().character.dispose();
 if(walkers.length<want&&now-built>=250){built=now;walkers.push(walker(walkers.length))}
 const i=courts.findIndex(q=>q[1]==off[0]&&q[2]==off[1]),th=game.mode=='mypark'?0:window.parkAngle(Math.max(0,i));
 const world=(x,z)=>{const[u,v]=spin(x-off[0],z-off[1],-th);return[u,v]};
 for(const a of walkers){const walk=()=>roam(a,dt),bones=window.npcPose?window.npcPose(a,walk):walk(),[mx,mz]=world(a.x,a.z);
  const m=Float32Array.from(bones),[ox,oz]=world(0,0);
  for(let k=0;k<240;k+=4){const[u,v]=spin(m[k],m[k+2],-th);m[k]=u;m[k+2]=v;if(k%16==12){m[k]+=ox;m[k+2]+=oz}}
  a.character.draw(cam,m)}}
// ---------- NPC count control
document.head.insertAdjacentHTML('beforeend',`<style>#npcs{position:fixed;z-index:30;left:10px;top:calc(env(safe-area-inset-top,0px) + 112px);display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:20px;border:1px solid #ffd76a;background:linear-gradient(135deg,#1b1233ee,#090611ee);color:#ffe9ad;font:900 italic 13px 'Big Shoulders Display',system-ui;letter-spacing:1px}#npcs[hidden]{display:none}
#npcs button{width:28px;height:28px;border-radius:50%;border:1px solid #6b55a0;background:#150f28;color:#fff;font:900 16px system-ui;touch-action:manipulation}</style>`);
const label=el('span',{}),set=(n,mine)=>{want=Math.min(MAX,Math.max(0,n));label.textContent='NPCs '+want;if(mine)share();try{localStorage.setItem('ghh-npcs',want)}catch{}};
const panel=el('div',{id:'npcs',hidden:true},el('button',{type:'button',textContent:'−',onclick:()=>set(want-2,true)}),label,el('button',{type:'button',textContent:'+',onclick:()=>set(want+2,true)}));
document.body.append(panel);set(boss()?want:0);
const heard=window.onServer;window.onServer=d=>{heard?.(d);if(d.t!='state')return;
 if(d.npc){shared=d.npc;if(boss()){for(const k in cleared)delete cleared[k];Object.assign(cleared,d.npc.cleared)}set(d.npc.n)}
 else{shared=null;if(boss())share();else set(0)}};
setInterval(()=>{panel.hidden=!(localStorage.getItem('ghh-admin')&&game.mode=='mypark'&&!selecting&&!document.body.classList.contains('mycourt')&&!document.querySelector('#shop,.box,#gate,#acct,#to,#spot:not([hidden])'))},200);
const oldWorld=drawWorld;
drawWorld=(cam,shadow)=>{oldWorld(cam,shadow);
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 const inPark=!document.body.classList.contains('mycourt')&&(game.mode=='mypark'||document.body.classList.contains('inpark'));
 if(!inPark||!window.randomFit)return;
 const{map,off}=window.parkInfo(),used=taken(),keep=tintFor;tintFor={};
 // every open court plays and is always drawn; the moves are worked out less often (30 a second close up, 12 far away)
 for(const c of window.parkApi.C){const id=map+':'+c[0];if(hidden(id)||used.has(c[1]+','+c[2]))continue;
  let g=games.get(id);if(!g){if(now-built<150)continue;built=now;games.set(id,g=newGame());step(g,.03);g.acc=Math.random()*.03}
  const V=view([c[1],c[2]]),mid=V.point([0,1,0]),every=Math.hypot(mid[0]-cam.eye[0],mid[2]-cam.eye[2])<25?1/30:1/12;
  g.acc+=dt;if(g.acc>=every){if(!g.p.some(a=>a.sh?.gs?.dead))step(g,Math.min(g.acc,.1));g.acc=0}
  for(const a of g.p){const w=V.bones(a.J.bones);a.character.draw(cam,window.shootable?window.shootable(a,V.point([a.x,0,a.z]),a.yaw,w):w)}
  obj.use({VP:cam.VP,eye:cam.eye,style:0});drawObj(sphere,V.point(g.ball),[BR,BR,BR],2,identity3)}
 drawWalkers(cam,dt,now);drawNets(cam,map,off);tintFor=keep};
})();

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
function actor(x,z){const prof=window.randomFit(true),character=createCharacter();character.build(prof);
 return{x,z,vx:0,vz:0,yaw:PI,stanceW:0,stanceF:0,character,handler:createHandler(),feet:createFeet(x,z),blender:createBlender(),J:null}}
const spot=()=>[Math.random()*8-4,Math.random()*3+.2];
function newGame(){return{p:[actor(0,1.5),actor(0,-.3)],o:Math.random()<.5?0:1,state:'dribble',t:0,go:2+Math.random()*4,next:.7,to:spot(),ball:[0,1,0],from:null,clock:Math.random()*9}}
function move(a,x,z,top,dt){const dx=x-a.x,dz=z-a.z,d=Math.hypot(dx,dz)||1,s=Math.min(top,d*3),k=Math.min(1,dt*8);
 a.vx+=(dx/d*s-a.vx)*k;a.vz+=(dz/d*s-a.vz)*k;a.x+=a.vx*dt;a.z+=a.vz*dt}
function solve(a,pose,jump,dt,events,air,legs){const D=a.character.dims;stepFeet(a.feet,a,D,dt,events,air);if(legs)placeLegs(a,D,legs,jump);a.J=solveSkeleton(D,toRigPose(a,pose,jump,0,a.feet))}
function step(g,dt){
 const A=g.p[g.o],B=g.p[1-g.o],k=A.character.dims.k;g.t+=dt;g.clock+=dt;
 const faceRim=Math.atan2(hoop[0]-A.x,hoop[2]-A.z);
 if(g.state=='dribble'){
  A.yaw=faceRim;move(A,g.to[0],g.to[1],2.6,dt);
  if(g.t>g.next){g.next=g.t+.6+Math.random();A.handler.queue=[['cross','between','behind','hesi'][Math.random()*4|0]];if(Math.random()<.5)g.to=spot()}
  const r=A.handler.step(dt,A,k,DATA.anims.dribbleStyle.basic);g.ball=[...A.handler.world];
  solve(A,A.blender.apply('dribble'+A.handler.count,r.pose,dt),0,dt,r.events,null);
  if(g.t>g.go&&A.handler.name=='cycle'){const d=sub(g.ball,[A.x,0,A.z]);g.from=[dot(d,actorRight(A.yaw)),g.ball[1],dot(d,actorFwd(A.yaw))];g.state='shot';g.t=0;g.st=shotStyle(ANIM());g.rel=null}
 }else{
  A.vx*=.8;A.vz*=.8;A.yaw=faceRim;
  const u=Math.min(1,g.t/g.st.len),f=shotFrame(g.st,A.character.dims,u,g.from);
  solve(A,A.blender.apply('shot',f.pose,dt),f.jump,dt,[],u>.36&&u<.88?f.jump:null,f.legs);
  if(u<.66)g.ball=toWorld(A,f.ball);
  else{if(!g.rel){g.made=Math.random()<.55;g.rel={p:g.ball,at:g.t,to:g.made?hoop:[hoop[0]+(Math.random()<.5?-.3:.3),hoop[1],hoop[2]+.2]}}
   const s=(g.t-g.rel.at)/1.1,R=g.rel;
   if(s<1){g.ball=mix3(R.p,R.to,s);g.ball[1]+=5*s*(1-s)}
   else{const v=s-1,side=g.made?0:(R.to[0]-hoop[0])*5;g.ball=[R.to[0]+side*v,Math.max(BR,R.to[1]-5*v*v*4),R.to[2]+(g.made?0:2*v)]}
   // next possession: the other CPU brings it up
   if(s>2){g.o=1-g.o;g.state='dribble';g.t=0;g.next=.7;g.go=2+Math.random()*4;g.to=spot();g.p[g.o].handler.reset(1)}}}
 // defender stays between the ball handler and the rim, and jumps at the shot
 const dx=hoop[0]-A.x,dz=hoop[2]-A.z,l=Math.hypot(dx,dz)||1,gap=Math.min(1,l*.5);
 move(B,A.x+dx/l*gap,A.z+dz/l*gap,2.8,dt);B.yaw=Math.atan2(A.x-B.x,A.z-B.z);
 const up=g.state=='shot'?Math.max(0,Math.sin(Math.min(1,g.t/g.st.len)*PI)):0,jump=up>.6?(up-.6)*.8:0;
 solve(B,B.blender.apply('guard',defensePose(B.character.dims.k,g.clock,up),dt),jump,dt,[],jump>.03?jump:null)}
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
window.nearCourt=()=>{if(game.mode!='mypark'||selecting||document.body.classList.contains('mycourt'))return -1;
 let best=-1,d=13;window.parkApi.C.forEach((c,i)=>{const q=Math.hypot(me.x-c[1],me.z-c[2]);if(q<d){d=q;best=i}});return best};
window.clearCourt=i=>{if(i!==window.nearCourt()){flash('Walk closer to that court first');return}const id=courtId(i);if(cleared[id])delete cleared[id];else{cleared[id]=1}try{localStorage.setItem('ghh-clear',JSON.stringify(cleared))}catch{}};
// ---------- people hanging around and strolling the park
const MAX=16,MAX_COURTS=matchMedia('(pointer:coarse)').matches?2:3,walkers=[];let want=6,walkMap='';try{const n=localStorage.getItem('ghh-npcs');if(n!=null)want=Math.min(MAX,Math.max(0,+n||0))}catch{}
const onCourt=(x,z)=>window.parkApi.C.find(c=>Math.abs(x-c[1])<8.3&&Math.abs(z-c[2])<8.8);
function free(){const[x0,x1,z0,z1]=window.parkApi.B;for(let i=0;i<60;i++){const x=x0+1+Math.random()*(x1-x0-2),z=z0+1+Math.random()*(z1-z0-2);if(!onCourt(x,z))return[x,z]}return[x0+1,z0+1]}
function walker(){const[x,z]=free(),a=actor(x,z);return Object.assign(a,{yaw:Math.random()*2*PI,phase:Math.random(),wait:Math.random()*5,to:free(),stuck:0})}
function stroll(a,dt){
 if(a.wait>0){a.wait-=dt;a.vx=a.vz=0;return}
 const dx=a.to[0]-a.x,dz=a.to[1]-a.z,d=Math.hypot(dx,dz);
 if(d<.4||a.stuck>1.5){a.wait=2+Math.random()*7;a.to=free();a.stuck=0;return}
 a.vx=dx/d*1.3;a.vz=dz/d*1.3;const px=a.x,pz=a.z;a.x+=a.vx*dt;a.z+=a.vz*dt;
 const c=onCourt(a.x,a.z); // slide round a court instead of cutting across it
 if(c){const ex=8.3-Math.abs(a.x-c[1]),ez=8.8-Math.abs(a.z-c[2]);
  if(ex<ez){a.x=c[1]+(a.x<c[1]?-8.3:8.3);a.z=pz+Math.sign(dz||1)*1.3*dt}else{a.z=c[2]+(a.z<c[2]?-8.8:8.8);a.x=px+Math.sign(dx||1)*1.3*dt}}
 a.stuck=Math.hypot(a.x-px,a.z-pz)<1.3*dt*.5||c?a.stuck+dt*.25:0;
 a.yaw=Math.atan2(a.x-px,a.z-pz)}
function drawWalkers(cam,dt,now){
 const{map,off}=window.parkInfo(),courts=window.parkApi.C;
 if(walkMap!=map){walkMap=map;for(const a of walkers){const[x,z]=free();Object.assign(a,{x,z,to:free(),feet:createFeet(x,z)})}}
 while(walkers.length>want)walkers.pop().character.dispose();
 if(walkers.length<want&&now-built>=250){built=now;walkers.push(walker())}
 const i=courts.findIndex(q=>q[1]==off[0]&&q[2]==off[1]),th=game.mode=='mypark'?0:window.parkAngle(Math.max(0,i));
 const world=(x,z)=>{const[u,v]=spin(x-off[0],z-off[1],-th);return[u,v]};
 for(const a of walkers){stroll(a,dt);const bones=window.parkPose(a,dt),[mx,mz]=world(a.x,a.z);
  if(Math.hypot(mx-cam.eye[0],mz-cam.eye[2])>60)continue;
  const m=Float32Array.from(bones),[ox,oz]=world(0,0);
  for(let k=0;k<240;k+=4){const[u,v]=spin(m[k],m[k+2],-th);m[k]=u;m[k+2]=v;if(k%16==12){m[k]+=ox;m[k+2]+=oz}}
  a.character.draw(cam,m)}}
// ---------- NPC count control
document.head.insertAdjacentHTML('beforeend',`<style>#npcs{position:fixed;z-index:30;left:10px;top:calc(env(safe-area-inset-top,0px) + 112px);display:flex;align-items:center;gap:6px;padding:3px 6px;border-radius:20px;border:1px solid #ffd76a;background:linear-gradient(135deg,#1b1233ee,#090611ee);color:#ffe9ad;font:900 italic 13px 'Big Shoulders Display',system-ui;letter-spacing:1px}#npcs[hidden]{display:none}
#npcs button{width:28px;height:28px;border-radius:50%;border:1px solid #6b55a0;background:#150f28;color:#fff;font:900 16px system-ui;touch-action:manipulation}</style>`);
const label=el('span',{}),set=n=>{want=Math.min(MAX,Math.max(0,n));label.textContent='NPCs '+want;try{localStorage.setItem('ghh-npcs',want)}catch{}};
const panel=el('div',{id:'npcs',hidden:true},el('button',{type:'button',textContent:'−',onclick:()=>set(want-2)}),label,el('button',{type:'button',textContent:'+',onclick:()=>set(want+2)}));
document.body.append(panel);set(want);
setInterval(()=>{panel.hidden=!(game.mode=='mypark'&&!selecting&&!document.body.classList.contains('mycourt')&&!document.querySelector('#shop,.box,#gate,#acct,#to,#spot:not([hidden])'))},200);
const oldWorld=drawWorld;
drawWorld=(cam,shadow)=>{oldWorld(cam,shadow);
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 const inPark=!document.body.classList.contains('mycourt')&&(game.mode=='mypark'||document.body.classList.contains('inpark'));
 if(!inPark||!window.randomFit)return;
 const{map}=window.parkInfo(),used=taken(),keep=tintFor;tintFor={};
 // only the nearest few courts you can see get players; a court that drops out hands its pair on (no rebuild, no leak)
 const near=[];
 for(const c of window.parkApi.C){const id=map+':'+c[0];if(cleared[id]||used.has(c[1]+','+c[2]))continue;
  const V=view([c[1],c[2]]),mid=V.point([0,1,0]),d=Math.hypot(mid[0]-cam.eye[0],mid[2]-cam.eye[2]);
  if(d<60&&(d<20||cam.project(mid)))near.push({id,V,d})}
 near.sort((a,b)=>a.d-b.d).length=Math.min(near.length,MAX_COURTS);
 const keepIds=new Set(near.map(n=>n.id));
 for(const{id,V}of near){let g=games.get(id);
  if(!g){const spare=[...games.keys()].find(k=>!keepIds.has(k));
   if(spare){g=games.get(spare);games.delete(spare)}
   else{if(now-built<250)continue;built=now;g=newGame()}
   games.set(id,g)}
  step(g,dt);
  for(const a of g.p)a.character.draw(cam,V.bones(a.J.bones));
  obj.use({VP:cam.VP,eye:cam.eye,style:0});drawObj(sphere,V.point(g.ball),[BR,BR,BR],2,identity3)}
 drawWalkers(cam,dt,now);tintFor=keep};
})();

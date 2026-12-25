const hoop=[0,3.05,-5.9];
// ---------- Curves: cubic Hermite keys [t,value,slope], baked to lookup tables
function lut(keys){const T=new Float32Array(257);for(let i=0;i<257;i++){const t=i/256;let j=0;while(j<keys.length-2&&t>keys[j+1][0])j++;
const[a,p,m]=keys[j],[b,q,n]=keys[j+1],d=b-a,u=min(1,max(0,(t-a)/d)),u2=u*u,u3=u2*u;
T[i]=(2*u3-3*u2+1)*p+(u3-2*u2+u)*d*m+(3*u2-2*u3)*q+(u3-u2)*d*n}return u=>T[min(256,max(0,u*256+.5|0))]}
const CURVE={ // u = 0..1 across the whole shot; set point is u=SET
 rate:lut([[0,.85,0],[.25,.9,1],[.45,1.35,0],[.62,.6,0],[.8,1,0],[1,1,0]]),
 crouch:lut([[0,.06,0],[.24,.3,0],[.45,0,-1],[.82,0,0],[.9,.2,0],[1,.06,0]]),
 jump:lut([[0,0,0],[.36,0,1],[.62,.5,0],[.86,0,-4],[1,0,0]]),
 lift:lut([[0,0,0],[.2,0,0],[.62,1,0],[1,1,0]]),
 flick:lut([[0,0,0],[.6,0,0],[.7,1,0],[1,1,0]])};
const SET=.62;
// ---------- Inertialization: decay the pose offset with a quintic, never cross-fade
function inert(x0,v0,T){const g=x0<0?-1:1;x0*=g;v0=min(0,v0*g);if(v0<0)T=min(T,-5*x0/v0);if(T<1e-4)return()=>0;
const a=max(0,(-8*v0*T-20*x0)/(T*T)),A=-(a*T*T+6*v0*T+12*x0)/(2*T**5),B=(3*a*T*T+16*v0*T+30*x0)/(2*T**4),C=-(3*a*T*T+12*v0*T+20*x0)/(2*T**3);
return t=>t>=T?0:g*(((((A*t+B)*t+C)*t+a/2)*t+v0)*t+x0)}
// ---------- Two-bone IK (law of cosines)
function ik(a,t,l1,l2,pole){let d=sub(t,a);const L=max(.05,min(l1+l2-.001,hypot(...d)));d=norm(d);
const x=(l1*l1-l2*l2+L*L)/(2*L),y=Math.sqrt(max(0,l1*l1-x*x)),p=norm(sub(pole,d.map(v=>v*dot(pole,d))));
return[a.map((v,i)=>v+d[i]*x+p[i]*y),a.map((v,i)=>v+d[i]*L)]}
const add=(a,b,k=1)=>a.map((v,i)=>v+b[i]*k),clamp=(v,a,b)=>min(b,max(a,v));
function spring(o,key,vkey,goal,w,dt){o[vkey]+=((goal-o[key])*w*w-2*w*o[vkey])*dt;o[key]+=o[vkey]*dt}
// ---------- State
const P={x:0,z:.5,vx:0,vz:0,yaw:PI,vyaw:0},input={x:0,y:0,shoot:false,queue:null};
let ball=[.4,.9,.5],vel=[0,-4,0],state='dribble',hand=1,hang=0,move=null,mt=0,shot=null,made=0,score=0,streak=0,age=0,spin=0,say=0,clock=0,pass=null;
const flash=t=>{m.textContent=t;say=1.3};
const right=()=>[-cos(P.yaw),0,sin(P.yaw)],fwd=()=>[sin(P.yaw),0,cos(P.yaw)];
const world=(x,y,z)=>add(add([P.x,y,P.z],right(),x),fwd(),z);
// ---------- Upper/lower body pose channels (the mask): hip,lean,roll,handX,handY,handZ,offX,offY,offZ
let cr=null,pose=[.06,.12,0,0,.43,.92,.26,-.4,1,.3],prev=pose,blends=null,bt=0,pending=false;
const transition=()=>pending=true;
const MOVES={cross:{len:.55,hip:.24},hesi:{len:.6,hip:.14},snatch:{len:.6,hip:.3}};
function targetPose(){ // hip,lean,roll,sway, right hand xyz, left hand xyz. Each arm keeps its own channels
 if(state=='shot'){const u=shot.u,l=CURVE.lift(u),f=CURVE.flick(u);
  return[CURVE.crouch(u),.3*(1-l)-.04+shot.pitch*l,shot.roll*l,0,.16,.85+l*1.27+f*.08,.28+f*.22-l*.12,-.06-.06*f,.82+l*1.12,.3-l*.1]}
 const sp=hypot(P.vx,P.vz);let hip=.12+sp*.02,lean=.18+sp*.035,roll=0,sway=0;
 const arm=(s,x,y,z)=>({[s]:[s*x,y,z]});let A;
 if(cr){const u=cr.t,w=min(1,u/.4);hip=.2+.12*sin(PI*u);lean=.34;sway=hand*.13*cos(PI*u);roll=sway*.6;
  A={...arm(hand,.43-.31*sin(PI*min(1,u/.7)),.9-.28*w,.42),...arm(-hand,.4,.64,.4)}}
 else{if(move){const u=mt/MOVES[move].len,dip=u<.25?sin(u/.25*PI/2):max(0,cos((u-.25)/.75*PI/2));hip+=MOVES[move].hip*dip;if(move=='snatch')lean+=.2*dip;if(move=='hesi'&&u>.25){hip-=.1;lean-=.18}}
  A={...arm(hand,.43,state=='pass'?1.15:.92-sp*.04,.28),...arm(-hand,.38,1.02,.32)}}
 return[hip,lean,roll,sway,...A[1],...A[-1]]}
function animate(dt){const goal=targetPose();
 if(pending){const next=goal;blends=pose.map((v,i)=>inert(v-next[i],(v-prev[i])/dt,.22));bt=0;pending=false}
 bt+=dt;prev=pose;pose=goal.map((v,i)=>v+(blends?blends[i](bt):0))}
// ---------- Footwork: world-planted feet, stride blended by speed
const feet=[-1,1].map(s=>({s,p:[s*.24,.06,.5],from:null,to:null,t:1}));
function footwork(dt,air){const sp=hypot(P.vx,P.vz),dur=.24-.02*min(sp,4);
 for(const f of feet){const home=add(world(f.s*(.25-.02*sp+(cr?.1:0)),.06,f.s*.05),[P.vx,0,P.vz],dur*.8);
  if(air){f.p=add(world(f.s*.17,.06+CURVE.jump(shot.u),.04-shot.pitch*.7),right(),shot.roll*.5);f.t=1;continue}
  if(f.t<1){f.t=min(1,f.t+dt/dur);const u=f.t*f.t*(3-2*f.t);f.p=f.from.map((v,i)=>v*(1-u)+home[i]*u);f.p[1]=.06+sin(PI*f.t)*.13}
  else{f.p[1]=.06;if(hypot(f.p[0]-home[0],f.p[2]-home[2])>.2&&feet.every(o=>o.t>=1)){f.from=[...f.p];f.t=0}}}}
// ---------- Dribble: ballistic ball, spring-damper toward the palm, catch only near apex
const palm=()=>{const i=hand>0?4:7;return world(pose[i],pose[i+1],pose[i+2])};
function dribble(dt){const target=palm(),sp=hypot(P.vx,P.vz);
 if(!cr&&input.queue=='cross'&&ball[1]>.45){input.queue=null;hang=0;cr={t:0,from:sub(ball,[P.x,0,P.z])};transition()}
 if(cr){cr.t=min(1,cr.t+dt/(.52-ATTR.handle*.0016));const u=cr.t,v=u<.5?u*2:u*2-1,a=u<.5?add(cr.from,[P.x,0,P.z]):world(0,BR,.55),b=u<.5?world(0,BR,.55):world(-hand*.4,.64,.4);
  ball=a.map((q,i)=>q+(b[i]-q)*(i==1?(u<.5?v*v:v*(2-v)):v));
  if(u>=1){hand=-hand;cr=null;vel=[P.vx,1.2,P.vz];hang=.08;transition()}return}
 if(hang>0){hang-=dt;for(const i of[0,1,2]){vel[i]+=((target[i]-ball[i])*900-vel[i]*55)*dt;ball[i]+=vel[i]*dt}
  if(hang<=0)vel[1]=-(move=='cross'?5:3.8)-sp*.3;return}
 for(const i of[0,2]){const v=i?P.vz:P.vx;vel[i]+=((target[i]-ball[i])*110-(vel[i]-v)*18)*dt;ball[i]+=vel[i]*dt}
 vel[1]-=16*dt;ball[1]+=vel[1]*dt;
 if(ball[1]<BR){ball[1]=BR; // floor contact is the branch frame
  if(input.queue&&input.queue!='cross'){move=input.queue;input.queue=null;mt=0;   if(move=='snatch'){const d=norm([P.x,0,P.z+5.9]);P.vx=d[0]*4.5;P.vz=d[2]*4.5}transition()}
  const apex=move=='hesi'?1.15:max(.62,.98-sp*.09);vel[1]=Math.sqrt(32*(apex-BR))}
 else if(vel[1]>0&&vel[1]<1&&hypot(ball[0]-target[0],ball[2]-target[2])<.4)hang=move=='hesi'?.3:.09}
// ---------- Shot
function startShot(){cr=null;const sp=hypot(P.vx,P.vz),to=norm([-P.x,0,-5.9-P.z]),away=-(P.vx*to[0]+P.vz*to[2]),side=P.vx*-to[2]+P.vz*to[0];
 shot={u:0,done:false,from:[...ball],gather:clamp(.82+Math.abs(ball[1]-1)*.35,.82,1.2),len:1.15,
 pitch:clamp(-away*.11,-.32,.25),roll:clamp(side*.08,-.25,.25),window:max(.018,.02+ATTR.three*.00035-sp*.006)};
 state='shot';move=null;input.queue=null;hang=0;transition()}
function release(){shot.done=true;state='flight';age=made=0;const e=shot.u-SET,green=Math.abs(e)<=shot.window;
 const T=1.15,k=green?1:1+clamp(e*.55,-.14,.14)+(random()-.5)*(hypot(P.vx,P.vz)*.015);
 const side=green?0:(random()-.5)*Math.abs(e)*.5,vx=(hoop[0]-ball[0])/T,vz=(hoop[2]-ball[2])/T;
 vel=[(vx-vz*side)*k,(hoop[1]-ball[1]+4.9*T*T)/T,(vz+vx*side)*k];flash(green?'Green':e<0?'Early':'Late')}
function updateShot(dt){const sh=shot,u=sh.u;sh.u+=dt*CURVE.rate(u)/(sh.len*(u<.36?sh.gather:1));
 if(!sh.done){const l=clamp(u/.3,0,1),w=l*l*(3-2*l),t=world(.12,pose[5]+CURVE.jump(u)+.08,pose[6]+.04);ball=sh.from.map((v,i)=>v*(1-w)+t[i]*w);
  if((!input.shoot&&u>.3)||sh.u>.76)release()}
 if(sh.u>=1){shot=null;if(state=='shot')state='flight';transition()}}
// ---------- Ball flight and the pass back
function flight(dt){age+=dt;const y0=ball[1];vel[1]-=9.8*dt;ball=add(ball,vel,dt);spin+=dt*9;
 if(ball[2]<-6.4+BR&&ball[2]>-6.7&&Math.abs(ball[0])<.9+BR&&ball[1]>2.9&&ball[1]<4&&vel[2]<0){ball[2]=-6.4+BR;vel[2]*=-.6}
 const q=sub(ball,hoop),r=hypot(q[0],q[2])||1,n=sub(q,[q[0]/r*RR,0,q[2]/r*RR]),d=hypot(...n),R=BR+.022;
 if(d<R){const a=n.map(v=>v/d),vn=dot(vel,a);ball=add(ball,a,R-d);if(vn<0)vel=add(vel,a,-1.6*vn)}
 if(!made&&y0>=hoop[1]&&ball[1]<hoop[1]&&r<RR-.04){made=1;streak++;score+=hypot(P.x,P.z+5.9)>6.6?3:2;flash(streak>2?`${streak} in a row`:'Bucket');vel[0]*=.3;vel[2]*=.3}
 if(ball[1]<BR){ball[1]=BR;vel=[vel[0]*.8,-vel[1]*.65,vel[2]*.8]}
 if(age>2.3&&!shot){if(!made)streak=0;state='pass';pass={t:0,from:[...ball],y:.7+random()*.9};transition()}}
function passBack(dt){pass.t=min(1,pass.t+dt/.6);const u=pass.t,t=world(hand*.2,pass.y,.3);
 ball=pass.from.map((v,i)=>v*(1-u)+t[i]*u);ball[1]+=sin(PI*u)*.8;
 if(u>=1){if(input.shoot)startShot();else{state='dribble';vel=[0,-2,0];transition()}}}
// ---------- Fixed-step update
function update(dt){clock+=dt;const air=state=='shot'&&shot.u>.36&&shot.u<.86;
 const back=norm([P.x,0,P.z+5.9]),side=[back[2],0,-back[0]];
 const slow=state=='shot'?0:move=='hesi'&&mt<.35?.3:1,top=2.8+ATTR.speed*.018,gx=(side[0]*input.x+back[0]*input.y)*top*slow,gz=(side[2]*input.x+back[2]*input.y)*top*slow;
 if(!air){const a=state=='shot'?2.5:move=='snatch'?4:9;P.vx+=clamp((gx-P.vx)*a,-18,18)*dt;P.vz+=clamp((gz-P.vz)*a,-18,18)*dt}
 P.x=clamp(P.x+P.vx*dt,-7,7);P.z=clamp(P.z+P.vz*dt,-5,5.2);
 let dy=Math.atan2(-P.x,-5.9-P.z)-P.yaw;dy=Math.atan2(sin(dy),cos(dy));spring(P,'yaw','vyaw',P.yaw+dy,11,dt);
 if(move&&(mt+=dt)>MOVES[move].len){move=null;transition()}
 if(input.shoot&&state=='dribble'&&!shot)startShot();
 animate(dt);if(shot)updateShot(dt);
 if(state=='dribble')dribble(dt);else if(state=='flight')flight(dt);else if(state=='pass')passBack(dt);
 footwork(dt,shot&&shot.u>.36&&shot.u<.86)}
// ---------- Skeleton and drawing
const hex=x=>[1,3,5].map(i=>parseInt(x.slice(i,i+2),16)/255);
function bone(a,b,r,col){const K=BODY.height/77,sc=q=>[P.x+(q[0]-P.x)*K,q[1]*K,P.z+(q[2]-P.z)*K];a=sc(a);b=sc(b);r*=K*(.55+BODY.weight/440);
 const d=sub(b,a),L=hypot(...d),y=norm(d),x=norm(cross(y,Math.abs(y[2])<.9?[0,0,1]:[1,0,0])),z=cross(x,y);
 draw(sphere,a.map((v,i)=>v+d[i]/2),[r,L/2+r*.6,r],6,[...x,...y,...z],col)}
function drawPlayer(){const[hip,lean,roll,sway]=pose,j=shot?CURVE.jump(shot.u):0,R=right(),F=fwd(),K=BODY.height/77,W=BODY.wingspan/82;
 const skin=hex(GEAR.skin),top=hex(GEAR.top),shorts=hex(GEAR.shorts),shoe=hex(GEAR.shoes),sleeve=GEAR.hoodie?top:skin;
 const pelvis=world(sway,.98-hip+j,0),up=norm(add(add([0,1,0],F,lean),R,roll)),chest=add(pelvis,up,.54),head=add(chest,up,.33);
 bone(pelvis,chest,GEAR.hoodie?.22:.19,top);bone(head,add(head,up,.02),.13,skin);bone(add(head,up,.06),add(head,up,.09),.125,[.04,.03,.02]);
 for(const f of feet){const a=add(pelvis,R,f.s*.12),[knee,ankle]=ik(a,f.p,.47,.47,add(F,R,f.s*.25));
  bone(a,knee,.11,shorts);bone(knee,ankle,.07,GEAR.hoodie?shorts:skin);bone(add(ankle,F,-.04),add(ankle,F,.17),.075,shoe)}
 for(const s of[-1,1]){const sh=add(add(chest,R,s*.23*BODY.shoulders/100),up,.04),i=s>0?4:7;let t=world(pose[i],pose[i+1]+j,pose[i+2]);
  if(state=='dribble'&&(cr||s==hand)){const local=[P.x+(ball[0]-P.x)/K,ball[1]/K,P.z+(ball[2]-P.z)/K];
   const w=cr?(s==hand?max(0,1-cr.t*3):max(0,cr.t*3-2)):.8;t=t.map((v,n)=>n==1?v+(min(1.1,max(.6,local[1]+BR))-v)*w:v+(local[n]-v)*w)}
  const[el,wr]=ik(sh,t,.32*W,.31*W,add(add([0,-.5,0],R,s*.9),F,-.55));
  bone(sh,el,.075,sleeve);bone(el,wr,.055,GEAR.sleeve&&s>0?[.04,.04,.05]:sleeve);bone(wr,add(add(wr,F,.09),[0,-.07,0],shot?CURVE.flick(shot.u):.3),.045,skin)}}
// ---------- Camera, HUD, input
let eye=null,look=null,cv3={x:0,vx:0,z:0,vz:0},acc=0;
function tick(dt){acc+=dt;while(acc>1/120){update(1/120);acc-=1/120}
 if(say>0&&(say-=dt)<=0)m.textContent='';s.textContent=score;k.textContent=`Streak ${streak}`;
 mt_.style.display=state=='shot'&&!shot.done?'block':'none';
 if(shot){fill.style.width=min(100,shot.u/.76*100)+'%';win.style.left=(SET-shot.window)/.76*100+'%';win.style.width=shot.window*2/.76*100+'%'}
 if(mode!='play')return menuCam(dt);
 const back=norm([P.x,0,P.z+5.9]),goal={x:P.x+back[0]*4.2,z:P.z+back[2]*4.2};
 if(!eye)Object.assign(cv3,goal);spring(cv3,'x','vx',goal.x,6,dt);spring(cv3,'z','vz',goal.z,6,dt);
 eye=[cv3.x,2.7,cv3.z];look=[P.x*.35,2.1,(P.z-11.8)/3]}
const pad={id:null};
c.onpointerdown=e=>{if(pad.id===null){pad.id=e.pointerId;pad.x=e.clientX;pad.y=e.clientY;c.setPointerCapture(e.pointerId)}};
c.onpointermove=e=>{if(e.pointerId===pad.id){input.x=clamp((e.clientX-pad.x)/60,-1,1);input.y=clamp((e.clientY-pad.y)/60,-1,1)}};
c.onpointerup=c.onpointercancel=e=>{if(e.pointerId===pad.id){pad.id=null;input.x=input.y=0}};
for(const el of document.querySelectorAll('button')){const d=el.dataset.a;
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);if(d=='shoot')input.shoot=true;else input.queue=d};
 el.onpointerup=el.onpointercancel=()=>{if(d=='shoot')input.shoot=false}}
const keys={};function key(e,on){keys[e.code]=on;input.x=(keys.KeyD?1:0)-(keys.KeyA?1:0);input.y=(keys.KeyS?1:0)-(keys.KeyW?1:0);
 if(e.code=='Space'){input.shoot=on;e.preventDefault()}const q={KeyJ:'cross',KeyK:'hesi',KeyL:'snatch'}[e.code];if(on&&q)input.queue=q}
onkeydown=e=>key(e,true);onkeyup=e=>key(e,false);

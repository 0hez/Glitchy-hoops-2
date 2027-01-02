'use strict';
// Frame loop, spring-damped virtual cameras, rendering and touch input.
const cam={s:{v:[0,1.4,5.6,0,1,1.2],d:[0,0,0,0,0,0]},zoom:1,shift:{v:[0,0],d:[0,0]},mode:''};
function cameraGoal(){
 const landscape=innerWidth>innerHeight;
 if(game.mode=='menu'){
  const k=me.character.dims.k,head=me.character.dims.head,a=[0,0,1.2],V={
   hero:[[0,1.3,5],[0,1,0]],face:[[.12,head+.03,1.15],[0,head-.03,0]],torso:[[.2,1.45*k,2.7],[0,1.18*k,0]],legs:[[.5,1,2.9],[0,.62*k,0]],
   feet:[[.75,.6,1.55],[0,.16,0]],back:[[0,1.5*k,2.8],[0,1.25*k,0]],anim:[[1.5,1.7,5.4],[0,1.3*k,0]],court:[[4.6,3.6,7.2],[0,1.4,-2]]}[ui.view];
  const eye=add(a,mul(sub(V[0],V[1]),cam.zoom)),look=add(a,V[1]),open=ui.screen!='home';
  return{eye:add(eye,V[1]),look,shift:open?(landscape?[-.44,0]:[0,.46]):[0,.12],stiff:6}}
 const back=norm([me.x,0,me.z-hoop[2]]),dunk=game.drive&&game.drive.u<1&&game.drive.kind=='dunk';
 return{eye:[me.x+back[0]*4.4,2.7,me.z+back[2]*4.4],look:[me.x*.35,2.05+(game.drive&&game.drive.jump||0)*.45,(me.z-11.8)/3],shift:[0,landscape?0:.24],stiff:6}}
function render(dt){
 const dpr=min(devicePixelRatio,2)*quality,w=innerWidth*dpr|0,h=innerHeight*dpr|0;if(w!=cw||h!=ch)resizeTargets(w,h);
 const g=cameraGoal(),goal=[...g.eye,...g.look];if(cam.mode!=game.mode&&game.mode!='menu'){cam.s.v=[...goal];cam.s.d.fill(0)}cam.mode=game.mode;
 springVec(cam.s,goal,g.stiff,dt);springVec(cam.shift,g.shift,7,dt);
 const eye=cam.s.v.slice(0,3),j=HoopFX.shake*.035;eye[0]+=(random()-.5)*j;eye[1]+=(random()-.5)*j;
 const look=cam.s.v.slice(3),as=w/h;
 const tn=(game.mode=='menu'?max(.4,.25/as):max(.55,.42/as))*(1-.1*sin(PI*min(1,game.pulse)));
 const view=makeCamera(eye,look,tn,as,cam.shift.v),menu=game.mode=='menu',defending=hasDefender(),ballPos=window.mpBall?mpBall(game.ball.p):game.ball.p;
 drawWorld(view,{ball:ballPos,a:[me.x,0,me.z],b:defending?[rival.x,0,rival.z]:[99,0,99]});
 // rim on its hinge, then the ball, players, net and effects
 const M=rimMatrix(),flat9=M.flat();
 obj.use({VP:view.VP,eye,ball:ballPos,pl:[me.x,0,me.z],pl2:[99,0,99]});
 drawObj(rim,rimPoint(M,hoop),[1,1,1],1,flat9);drawObj(cube,[hoop[0],hoop[1]-.03+rimState.board*.3,hoop[2]-RR-.07],[.16,.08,.16],5);
 drawObj(sphere,ballPos,[BR,BR,BR],2,game.ball.spin.flat());
 if(me.J)me.character.draw(view,me.J.bones);
 if(defending&&rival.J)rival.character.draw(view,rival.J.bones);
 const lines=[];for(const[a,b]of net.lines)for(const i of[a,b])lines.push(...net.pts[i].p,.96,.96,.98,.9);
 drawStrips(view,lines,gl.LINES,false);fx.draw(view);
 present(view,menu?{focus:len(sub([me.x,1.1,me.z],eye)),blur:ui.view=='court'?5:11}:null);
 const at=!menu&&game.meter&&me.J?view.project(me.J.chest):null;drawMeter(at?{...game.meter,at}:null)}
let last=0,acc=0,failed=false,quality=1,slow=16,checked=0;
function frame(t){
 requestAnimationFrame(frame); // booked first, so one error can't freeze the game for good
 const ms=t-last,dt=window.GP?0:clamp(ms/1000,0,.05);last=t;
 if(ms<200)slow+=(ms-slow)*.05;
 if(t-checked>2000){checked=t;if(slow>20)quality=max(.6,quality-.1);else if(slow<17.5)quality=min(1,quality+.05)}
 // green-release hitstop slows the simulation, not the UI
 game.hitstop=max(0,game.hitstop-dt);game.pulse=max(0,game.pulse-dt*2.6);
 const d=game.drive,slowmo=d&&d.kind=='dunk'&&d.u>.55&&d.u<SLAM?.8:1;
 acc+=dt*(game.hitstop>0?.08:slowmo)*(window.mpSlow||1);while(acc>=1/120){update(1/120);acc-=1/120}
 if(game.messageT>0&&(game.messageT-=dt)<=0)$('msg').textContent='';
 if(game.mode!='menu'){$('score').textContent=game.score;
  $('info').textContent=game.mode=='career'?'To 21':game.mode=='park'?`Rival ${game.oppScore}\nTo ${capOf()}`:`Streak ${game.streak}`;
  $('stam').firstElementChild.style.width=me.stamina*100+'%'}
 for(const b of document.querySelectorAll('#pad button'))b.classList.toggle('loop',b.dataset.a===game.loop);
 render(dt)}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();flash('Graphics reset, reloading…');setTimeout(()=>location.reload(),1200)});
// ---------- Input: joystick in game, inertial turntable and pinch zoom in menus
const pointers=new Map();let pinch=0;
canvas.onpointerdown=e=>{unlockAudio();canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,t:performance.now()});game.turnV=0;pinch=0};
canvas.onpointermove=e=>{const p=pointers.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,now=performance.now(),dt=max(8,now-p.t)/1000;p.x=e.clientX;p.y=e.clientY;p.t=now;
 if(game.mode=='menu'){
  if(pointers.size==2){const[a,b]=[...pointers.values()],d=hypot(a.x-b.x,a.y-b.y);if(pinch)cam.zoom=clamp(cam.zoom*pinch/max(1,d),.55,1.6);pinch=d}
  else{game.turn+=dx*.012;game.turnV=clamp(dx*.012/dt,-12,12)}}
 else if(pointers.keys().next().value===e.pointerId){input.x=clamp((p.x-p.x0)/60,-1,1);input.y=clamp((p.y-p.y0)/60,-1,1)}};
canvas.onpointerup=canvas.onpointercancel=e=>{const p=pointers.get(e.pointerId);if(p&&performance.now()-p.t>80)game.turnV=0;const first=pointers.keys().next().value===e.pointerId;pointers.delete(e.pointerId);pinch=0;if(first)input.x=input.y=0};
canvas.onwheel=e=>{if(game.mode=='menu')cam.zoom=clamp(cam.zoom*Math.exp(e.deltaY*.001),.55,1.6)};
for(const b of document.querySelectorAll('#pad button')){const a=b.dataset.a;
 b.onpointerdown=e=>{e.preventDefault();unlockAudio();b.setPointerCapture(e.pointerId);if(a=='shoot')input.shoot=true;else if(a=='dunk')input.dunk=true;else if(a=='size')input.sizeUp=true;else input.queue=a};
 b.onpointerup=b.onpointercancel=()=>{if(a=='shoot')input.shoot=false}}
const keys={};
function key(e,on){if(game.mode=='menu'||/INPUT|TEXTAREA/.test(e.target.tagName))return;keys[e.code]=on;
 input.x=(keys.KeyD?1:0)-(keys.KeyA?1:0);input.y=(keys.KeyS?1:0)-(keys.KeyW?1:0);
 if(e.code=='Space'){input.shoot=on;e.preventDefault()}
 if(on&&e.code=='KeyF'&&!e.repeat)input.dunk=true;
 const q={KeyJ:'cross',KeyK:'hesi',KeyL:'snatch',KeyU:'between',KeyI:'behind'}[e.code];if(on&&q&&!e.repeat)input.queue=q;if(on&&e.code=='KeyO'&&!e.repeat)input.sizeUp=true}
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
addEventListener('blur',()=>{input.shoot=false;input.x=input.y=0;for(const k in keys)keys[k]=false});
setCourt(profile.court);goHome();
document.fonts?.ready.then(()=>{me.character.paintNames();rival.character.paintNames()});
requestAnimationFrame(t=>{last=t;requestAnimationFrame(frame)});

'use strict';
// difficulty, camera angles, stuck-ball rescue, defender spacing and the heavy dunk sound
(()=>{
const D=[{n:'Rookie',ankle:.55,speed:.9,gap:.95},{n:'Pro',ankle:.14,speed:1.05,gap:.86},{n:'All-Star',ankle:.08,speed:1.14,gap:.8},{n:'Superstar',ankle:.045,speed:1.22,gap:.76},{n:'Hall of Fame',ankle:.02,speed:1.3,gap:.73}];
const get=k=>{try{return+localStorage.getItem(k)||0}catch{return 0}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let di=localStorage.getItem('ghh-diff')==null?1:get('ghh-diff')%5,ci=get('ghh-cam')%7;window.DIFF=D[di];
const behind=(far,high)=>b=>({eye:[me.x+b[0]*far,high,me.z+b[2]*far],look:[me.x*.5,1.6,me.z-3]});
const CAMS=[['2K Cam'],['Broadcast',()=>({eye:[11.5,6,1],look:[0,1.2,-2]})],['High Behind',behind(7,6.2)],['Low Drive',behind(3.2,1.3)],
 ['Baseline',()=>({eye:[3.5,3.4,-8.8],look:[me.x,1.2,me.z]})],['Overhead',()=>({eye:[0,14,4],look:[0,0,-1.5]})],['Sideline',()=>({eye:[-11,2.6,me.z+1],look:[me.x,1.5,me.z-1]})]];
const playing=()=>game.mode!='menu'&&game.mode!='mypark';
const base=cameraGoal;cameraGoal=()=>{const g=base();return ci&&playing()?{...g,...CAMS[ci][1](norm([me.x,0,me.z-hoop[2]]))}:g};
const pill=(top,fn)=>{const b=el('button',{type:'button',onclick:fn,style:'position:fixed;z-index:31;right:10px;top:calc(env(safe-area-inset-top,0px) + '+top+'px);color:#fff;font:600 13px system-ui;border:1px solid #fff5;border-radius:20px;background:#0006;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:7px 13px'});document.body.append(b);return b};
const cam=pill(152,()=>{ci=(ci+1)%7;put('ghh-cam',ci);flash('Camera: '+CAMS[ci][0])}),dif=pill(190,()=>{di=(di+1)%5;put('ghh-diff',di);window.DIFF=D[di];flash('Difficulty: '+D[di].n)});
setInterval(()=>{cam.hidden=!playing();dif.hidden=game.mode=='menu';cam.textContent='🎥 '+CAMS[ci][0];dif.textContent='★ '+D[di].n},250);
let stuck=0,rush=null,shove=null;
const isThree=()=>Math.hypot(me.x,me.z-hoop[2])>6.6;
// on a three he stays grounded until the ball has left your hand
const guard=updateRival;updateRival=dt=>{const s=game.shot;if(s&&!s.released&&isThree()&&!(typeof cpu!='undefined'&&cpu))game.contest=0;guard(dt)};
function rescue(){stuck=0;Object.assign(game,{phase:'dribble',shot:null,drive:null,meter:null,pass:null,loop:null,sizeQueue:[],freeze:0,ball:createBall()});game.handler.reset(1);game.handler.queue=[];me.burst=null;game.slide=null;input.shoot=input.dunk=false}
const old=update;update=dt=>{AK.chance=D[di].ankle;
 // joystick follows whatever the screen shows
 const keep=[input.x,input.y],attack=!(typeof cpu!='undefined'&&cpu);
 if(ci&&playing()&&attack){const g=cameraGoal(),f=norm([g.look[0]-g.eye[0],0,g.look[2]-g.eye[2]-.01]),d=norm([hoop[0]-me.x,0,hoop[2]-me.z]),
   w=[-f[2]*input.x-f[0]*input.y,f[0]*input.x-f[2]*input.y];input.x=-d[2]*w[0]+d[0]*w[1];input.y=-d[0]*w[0]-d[2]*w[1]}
 old(dt);[input.x,input.y]=keep;
 if(!playing()||game.over){stuck=0;return}
 // ball left on its own: give it back
 const b=game.ball.p,lost=game.phase=='dribble'?Math.hypot(b[0]-me.x,b[2]-me.z)>2.2:!(game.drive&&game.drive.u<1);
 stuck=lost&&!rival.rag&&!me.ankle?stuck+dt:0;if(stuck>(game.phase=='dribble'?.7:4.5))rescue();
 // closeout on twos: after a reaction delay he sprints at you and leaves his feet (threes are handled below)
 const shot=game.shot;
 if(rush)return;
 if(!shot||isThree()||!attack||!hasDefender()||rival.ankle||rival.rag||rival.stun>0){rival.leap=null;return}
 if(!rival.leap||rival.leap.shot!==shot)rival.leap={shot,t:0,wait:[.26,.19,.14,.1,.07][di]*(.7+Math.random()*.6),gone:false,near:Math.hypot(rival.x-me.x,rival.z-me.z)<2.1};
 const L=rival.leap;L.t+=dt;if(!L.near){rival.leap=null;rival.leap=L;return}if(L.t<L.wait||L.t>L.wait+.55)return;
 if(!L.gone){L.gone=true;rival.act={type:'block',t:0}}
 const x=me.x-rival.x,z=me.z-rival.z,g=Math.hypot(x,z)||1,s=Math.min(Math.max(0,g-.62),5.5*D[di].speed*dt)/g;rival.x+=x*s;rival.z+=z*s;rival.yaw=Math.atan2(x,z)};
const cele=celebratePose;celebratePose=(k,Dm,t,b)=>{if(k!='stare')return cele(k,Dm,t,b);const s=Dm.k,a=Math.atan2(rival.x-me.x,rival.z-me.z)-me.yaw;
 return[{b:[.34,0,0,.34,0,0,0,.2],h:[{w:[.18*s,1.2*s,.7],f:[0,0,1],n:[0,-1,0],pole:[1,-.4,0]},b.h[1]]},Math.atan2(Math.sin(a),Math.cos(a))*Math.min(1,t/.15)]};
// three-pointer: ball leaves your hand, THEN the defender flies at you, you collide and fall, then get up
let hitShot=null,watch=null;const inner=update;
const rel=release;release=(...a)=>{if(rush)rival.act=null;return rel(...a)}; // the jump never swats the ball
update=dt=>{
 const down=!!me.ankle;if(down){input.x=input.y=0;input.shoot=input.dunk=false;input.queue=null}
 inner(dt);
 if(!playing()){rush=shove=watch=null;AK.fadeIn=.09;return}
 // he lands side-on and watches the ball drop
 if(watch){watch.t+=dt;rival.x=watch.x;rival.z=watch.z;rival.vx=rival.vz=0;
  const to=Math.atan2(me.x-rival.x,me.z-rival.z)+1.35;rival.yaw+=Math.atan2(Math.sin(to-rival.yaw),Math.cos(to-rival.yaw))*Math.min(1,dt*9);
  if(watch.t<.45){rival.act={type:'rush',t:Math.min(.69,watch.from+watch.t*.75)};rival.leap={}}
  if(watch.t>1.7||game.phase=='dribble'){watch=null;rival.leap=null}}
 if(me.ankle){rush=null;stepAnkle(me,me.character.dims,dt);
  if(shove){shove.t+=dt;const d=1.6*Math.max(0,1-shove.t/.45)*dt,c=me.ankle;
   if(c){c.x+=shove.x*d;c.z+=shove.z*d;c.ux+=shove.x*d;c.uz+=shove.z*d;me.x+=shove.x*d;me.z+=shove.z*d}
   if(shove.t>.45||!c)shove=null}
  return}
 shove=null;AK.fadeIn=.09;
 const s=game.shot;
 if(!rush&&s&&s!==hitShot&&(s.released||s.mt>.1)&&!(typeof cpu!='undefined'&&cpu)&&hasDefender()){hitShot=s;
  if(isThree()&&!rival.rag&&!rival.ankle&&!(rival.stun>0)&&Math.hypot(rival.x-me.x,rival.z-me.z)<3)rush={shot:s,t:0,r:0}}
 if(!rush)return;
 if(rival.rag||rival.ankle||(!rush.shot.released&&game.shot!==rush.shot)){rush=null;rival.leap=null;return}
 rush.t+=dt;if(rush.shot.released)rush.r+=dt;
 const x=me.x-rival.x,z=me.z-rival.z,g=Math.hypot(x,z)||1,step=Math.min(Math.max(0,g-.8),9*dt)/g;
 rival.x+=x*step;rival.z+=z*step;rival.yaw=Math.atan2(x,z);
 const at=Math.min(.35,rush.t*1.4)+rush.r*.5;rival.leap={shot:rush.shot};rival.act={type:'rush',t:at};
 if(rush.r>.08&&me.J){watch={t:0,x:rival.x,z:rival.z,from:at};
  if(g<1.6&&!window.flipping?.()){shove={t:0,x:x/g,z:z/g};game.celebrate=null;me.yaw=Math.atan2(-x,-z);AK.fadeIn=.26;startAnkle(me,me.character.dims);me.ankle.hold=true;sfx.floor(9)}
  else{const gap=window.flipping?.()?.92:.78;if(g<gap){const n=g>.001?[x/g,z/g]:[0,-1];rival.x=me.x-n[0]*gap;rival.z=me.z-n[1]*gap}}
  rush=null}};
// both arms stretched at your head for the whole jump, then pushing through as you drop
const reachPose=defensePose;defensePose=(k,t,contest)=>{const p=reachPose(k,t,contest);if(!rush&&!(watch&&watch.t<.3))return p;
 const g=Math.hypot(me.x-rival.x,me.z-rival.z),y=1.82*me.character.dims.k-(rival.air||0);
 return{...p,h:[0,1].map(i=>{const side=i?-1:1;return{w:[side*.13*k,y,Math.max(.3,Math.min(.75,g-.08))],f:norm([0,.2,1]),n:norm([-side*.2,-.3,1]),pole:[side,-.3,-.3]}})}};
// no possession change until everyone who was knocked down is back up
const poss=endPossession;endPossession=(...a)=>{if(me.ankle)return;return poss(...a)};
// while you defend: jumping at a close three makes it much harder to score
const contested=release;release=(...a)=>{const s=game.shot;if(s&&typeof cpu!='undefined'&&cpu&&Math.hypot(me.x,me.z-hoop[2])>6.6){const gap=Math.hypot(rival.x-me.x,rival.z-me.z),up=rival.act?.type=='block';
  if(up&&gap<2.2&&Math.random()<Math.min(.85,.85-.4*Math.max(0,gap-.9))){s.window=-1;flash('Great contest','#3ddc6e')}}return contested(...a)};
// no splash screen between games
window.vsCut=()=>{};
// heavy slam: floor-shaking thud, rim bang, then the rim and glass rattling
sfx.slam=()=>{tone(130,34,.5,.9);tone(75,28,.7,.8);noise(.14,.9,260,.8);noise(.09,.6,1400,1.5);tone(520,470,.45,.22,'triangle',.02);tone(910,860,.3,.1,'square',.03);for(let i=1;i<6;i++)noise(.05,.3/i,2600,4,.07*i)};
})();

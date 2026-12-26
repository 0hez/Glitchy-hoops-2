'use strict';
const $=id=>document.getElementById(id);
const input={x:0,y:0,shoot:false,queue:null,sizeUp:false};
const RIM_FLAT=[hoop[0],0,hoop[2]];
function createActor(prof){const character=createCharacter();character.build(prof);
 return{x:0,z:.5,vx:0,vz:0,yaw:PI,vyaw:0,stamina:1,profile:prof,character,feet:createFeet(0,.5),blender:createBlender(),J:null,
  place(x,z,yaw){Object.assign(this,{x,z,yaw,vx:0,vz:0,vyaw:0});this.feet=createFeet(x,z);this.feet.forEach(f=>f.p=toWorld(this,[f.s*.24,.08,0]));this.blender=createBlender()}}}
const me=createActor(profile);
const rival=createActor(sanitize({name:'RIVAL',number:23,look:{skin:'#6b3f27',hair:2},body:{heightCm:196,weightKg:98,wingspanCm:209},equipped:{top:'tank',bottom:'shorts',shoes:'high',head:'band'},
 colors:{tank:['#b3122f','#f4f4f4','#15151a'],shorts:['#b3122f','#15151a','#f4f4f4'],high:['#15151a','#b3122f','#f4f4f4'],band:['#15151a','#b3122f','#f4f4f4']}}));
const game={mode:'menu',phase:'dribble',handler:createHandler(),ball:createBall(),shot:null,dunk:null,pass:null,celebrate:null,score:0,oppScore:0,streak:0,timer:0,over:false,
 hitstop:0,pulse:0,message:'',messageT:0,meter:null,clock:0,contest:0,freeze:0,squeakT:0,sizeQueue:[],
 preview:{kind:'idle',t:0},turn:0,turnV:0};
function flash(text,color=''){const e=$('msg');e.textContent=text;e.style.color=color;game.messageT=1.4}
const attr=k=>me.profile.attributes[k];
// ---------- Mode control
function startMode(mode){
 Object.assign(game,{mode,phase:'dribble',shot:null,dunk:null,pass:null,celebrate:null,score:0,oppScore:0,streak:0,over:false,timer:mode=='career'?90:0,sizeQueue:[],meter:null,hitstop:0,pulse:0,contest:0,freeze:0});
 game.handler.reset(1);me.place(0,1.2,PI);me.stamina=1;rival.place(0,-.2,0);fx.clear();game.ball=createBall();input.shoot=false;input.queue=null;input.sizeUp=false;
 flash({practice:'Practice Court',career:'Rookie Night: 21 in 90s',park:'Park 1v1: first to 11'}[mode])}
function enterMenu(){game.mode='menu';game.meter=null;fx.clear();me.place(0,1.2,0);game.handler.reset(1);setPreview('idle');game.ball=createBall();$('msg').textContent=''}
function setPreview(kind){game.preview={kind,t:0};game.handler.reset(1);game.shot=game.dunk=game.celebrate=null;game.sizeQueue=[];me.blender=createBlender();fx.clear()}
function endGame(won,title){game.over=true;const bonus=won?(game.mode=='career'?250:150):0;me.profile.vc+=bonus;if(won&&game.mode=='career')me.profile.stats.careerWins++;saveProfile();
 $('endTitle').textContent=title;$('endText').textContent=won?`You earned ${bonus} VC`:'Run it back?';$('end').hidden=false}
const hasDefender=()=>game.mode=='career'||game.mode=='park';
// ---------- Shot and dunk
function contestAmount(){if(!hasDefender())return 0;const d=hypot(rival.x-me.x,rival.z-me.z),to=norm([-me.x,0,hoop[2]-me.z]),dr=norm([rival.x-me.x,0,rival.z-me.z]);
 return clamp((2.1-d)/1.4,0,1)*(.3+.7*max(0,dot(to,dr)))*(game.freeze>0?.25:1)}
function greenWindow(){const dist=hypot(me.x,me.z-hoop[2]),rating=dist>6.6?attr('three'):dist<2.6?attr('close'):attr('mid'),p=me.profile;
 let w=.042*(.45+rating/99*.85);
 w*=1-game.contest*max(.3,.72-(badge(p,'deadeye')+1)*.07);
 w*=.62+.38*me.stamina;w*=1-min(.3,hypot(me.vx,me.vz)*.065);
 if(dist<=6.6&&badge(p,'midrange')>=0)w+=.0022*(badge(p,'midrange')+1);
 return max(.01,w)}
function ballLocal(){const d=sub(game.ball.p,[me.x,0,me.z]);return[dot(d,actorRight(me.yaw)),game.ball.p[1],dot(d,actorFwd(me.yaw))]}
function startAttack(){
 const dist=hypot(me.x,me.z-hoop[2]);game.handler.reset(1);game.sizeQueue=[];
 if(dist<2.9&&attr('dunk')>=70&&me.stamina>.2){const away=norm([me.x-hoop[0],0,max(.35,me.z-hoop[2])]);
  game.phase='dunk';game.dunk={u:0,from:ballLocal(),start:[me.x,me.z],end:[hoop[0]+away[0]*.43,hoop[2]+away[2]*.43],slammed:false};me.stamina=max(0,me.stamina-.18);return}
 game.contest=contestAmount();const st=shotStyle(me.profile.animations);
 game.phase='shot';game.shot={u:0,st,from:ballLocal(),released:false,window:greenWindow(),result:null};me.stamina=max(0,me.stamina-.07)}
function release(){
 const s=game.shot,b=game.ball,e=s.u-SET,dist=hypot(me.x,me.z-hoop[2]),contest=contestAmount();game.contest=contest;
 s.released=true;s.releaseU=s.u;const green=abs(e)<=s.window;game.phase='flight';
 Object.assign(b,{age:0,stage:0,grazed:0,scored:false,locked:false});
 const right=norm([-(hoop[2]-b.p[2]),0,hoop[0]-b.p[0]]);b.w=mul(right,14); // backspin
 const T=clamp(.9+dist*.062,1,1.5);
 const blocked=hasDefender()&&contest>.72&&random()<(contest-.6)*(1.05-attr('close')/200);
 if(blocked){b.v=[(random()-.5)*3,-1.5,3.2];s.result='miss';flash('Blocked','#ff5d4a');sfx.floor(6);return}
 if(green){b.v=solveShot(b.p,hoop,T,b.w);b.locked=true;s.result='green';me.profile.stats.greens++;onGreen();return}
 const err=abs(e)-s.window,k=1+Math.sign(e)*clamp(.022+err*.7,0,.14)+(random()-.5)*(contest*.04+hypot(me.vx,me.vz)*.008+.008);
 const v=solveShot(b.p,hoop,T,b.w),side=(random()-.5)*(err*.35+.012);
 b.v=[v[0]*k-v[2]*side,v[1],v[2]*k+v[0]*side];s.result='miss';flash(e<0?'Early':'Late','#fff4e0')}
function onGreen(){
 flash('GREEN','#2bff88');sfx.green();game.hitstop=.12;game.pulse=1;
 const an=me.profile.animations,at=[me.x,0,me.z];
 fx.burst(an.greenFx,at,an.greenFx=='flame'?()=>game.ball.p:null);
 for(let i=0;i<40;i++){const a=random()*7,s=1+random()*2.5;fx.spark(game.ball.p,[cos(a)*s,random()*3,sin(a)*s],[.2,1,.45],.5)}
 game.celebrate={kind:an.celebration=='auto'?['fist','goggles','turn'][random()*3|0]:an.celebration,t:0,wait:true}}
function slam(){
 const d=game.dunk,b=game.ball;d.slammed=true;game.phase='flight';const contest=contestAmount();
 if(hasDefender()&&contest>.65&&badge(me.profile,'posterizer')<1&&random()<contest*.4){b.v=[(random()-.5)*4,2,4];Object.assign(b,{age:0,stage:0,scored:false,locked:false});flash('Blocked at the rim','#ff5d4a');sfx.board(6);return}
 Object.assign(b,{p:[hoop[0],hoop[1]+.09,hoop[2]],v:[0,-6.5,0],w:[3,0,0],age:0,stage:0,grazed:0,scored:false,locked:true});
 hitRim(5.5,(random()-.5)*1.2);sfx.slam();game.pulse=1;game.hitstop=.09;fx.burst(me.profile.animations.greenFx=='bolt'?'bolt':'ring',[me.x,0,me.z])}
function onBallEvents(events){
 for(const e of events){
  if(e.type=='rim')sfx.rim(e.v);if(e.type=='board')sfx.board(e.v);if(e.type=='floor'&&game.phase=='flight')sfx.floor(e.v);
  if(e.type=='score'){sfx.swish(e.clean);const three=hypot(me.x,me.z-hoop[2])>6.6,pts=three?3:2;game.streak++;game.score+=pts;
   me.profile.vc+=(game.shot?.result=='green'?15:5);me.profile.stats.makes++;saveProfile();
   for(let i=0;i<24;i++){const a=random()*7;fx.spark(add(hoop,[0,-.3,0]),[cos(a)*1.4,random()*1.5,sin(a)*1.4],e.clean?[1,.9,.5]:[1,.55,.25],.55)}
   if(game.shot?.result!='green')flash(game.streak>2?`${game.streak} in a row`:e.clean?'Swish':'Bucket','#ffb347')}}}
function endPossession(){
 const b=game.ball;if(!b.scored){game.streak=0;if(game.mode=='park'){game.oppScore++}}
 game.phase='pass';game.pass={t:0,from:[...b.p]};game.shot=null;game.dunk=null;game.celebrate=null;b.locked=false;
 if(!game.over){if(game.mode=='park'&&game.score>=11)endGame(true,'You win the park run');else if(game.mode=='park'&&game.oppScore>=11)endGame(false,'Rival wins');
  else if(game.mode=='career'&&game.score>=21)endGame(true,'Rookie Night: cleared');else if(game.mode=='career'&&game.timer<=0)endGame(false,'Time is up')}}
// ---------- Player update
function movePlayer(dt,locked){
 const back=norm([me.x,0,me.z-hoop[2]]),side=[back[2],0,-back[0]];
 const top=(2.7+attr('speed')/99*1.7)*(.7+.3*me.stamina),move=game.handler.name;
 const slow=locked?0:move=='hesi'&&game.handler.t<.4?.2:1;
 const gx=(side[0]*input.x+back[0]*input.y)*top*slow,gz=(side[2]*input.x+back[2]*input.y)*top*slow;
 const a=locked?2.5:move!='cycle'?3.2:9;me.vx+=clamp((gx-me.vx)*a,-18,18)*dt;me.vz+=clamp((gz-me.vz)*a,-18,18)*dt;
 me.x=clamp(me.x+me.vx*dt,-7,7);me.z=clamp(me.z+me.vz*dt,-5,5.2);
 const sp=hypot(me.vx,me.vz),drain=1-(badge(me.profile,'tireless')+1)*.1;
 me.stamina=clamp(me.stamina+dt*(sp>3?-.075*drain*(1.4-attr('stamina')/150):.11),0,1);
 let dy=Math.atan2(hoop[0]-me.x,hoop[2]-me.z)-me.yaw;dy=Math.atan2(sin(dy),cos(dy));
 me.vyaw+=(dy*121-22*me.vyaw)*dt;me.yaw+=me.vyaw*dt;
 game.squeakT-=dt;if(game.squeakT<0&&sp>2.5&&random()<dt*2){sfx.squeak();game.squeakT=.5}}
function startMove(name){game.handler.queue=[name];me.stamina=max(0,me.stamina-.035)}
// Run the dribble and return this frame's pose, events and ball position
function dribbleStep(dt,prof){
 const k=me.character.dims.k,style=DATA.anims.dribbleStyle[prof.animations.dribbleStyle];
 if(game.sizeQueue.length&&!game.handler.queue.length&&game.handler.name=='cycle')game.handler.queue=[game.sizeQueue.shift()];
 const r=game.handler.step(dt,me,k,style);
 for(const e of r.events)if(e=='bounce')sfx.dribble();
 game.ball.p=[...game.handler.world];game.ball.w=[9,0,0];game.ball.spin=mmul(axisAngle(actorRight(me.yaw),-7*dt),game.ball.spin);
 return r}
function updatePlayer(dt){
 const D=me.character.dims,k=D.k,an=me.profile.animations;let pose,key,jump=0,yawAdd=0,events=[],air=null;
 const inShot=game.shot&&game.shot.u<1,inDunk=game.dunk&&game.dunk.u<1;
 if(input.queue){if(game.phase=='dribble')startMove(input.queue);input.queue=null}
 if(input.sizeUp){if(game.phase=='dribble'&&!game.sizeQueue.length&&game.handler.name=='cycle')game.sizeQueue=[...DATA.anims.sizeUp[an.sizeUp].moves];input.sizeUp=false}
 if(input.shoot&&game.phase=='dribble'&&!game.over)startAttack();
 const busy=game.phase=='shot'||game.phase=='dunk'||inShot||inDunk;
 if(!(game.dunk&&game.dunk.u<1)&&!(game.shot&&game.shot.u>.36&&game.shot.u<.88))movePlayer(dt,busy);
 if(game.dunk&&game.dunk.u<1){const d=game.dunk;d.u+=dt/DUNK_T;const w=smooth((d.u-.2)/.38),nx=mix(d.start[0],d.end[0],w),nz=mix(d.start[1],d.end[1],w);
  me.vx=(nx-me.x)/dt*.4;me.vz=(nz-me.z)/dt*.4;me.x=nx;me.z=nz;me.yaw=Math.atan2(hoop[0]-me.x,hoop[2]-me.z);
  const f=dunkFrame(an.dunk,D,min(1,d.u),d.from);pose=f.pose;jump=f.jump;key='dunk';if(jump>.03)air=jump;
  if(!d.slammed){game.ball.p=toWorld(me,f.ball);if(d.u>=SLAM)slam()}
  if(d.u>=1){me.vx=me.vz=0}}
 else if(game.shot&&game.shot.u<1){const s=game.shot,len=s.st.len;s.u=min(1,s.u+dt/len);
  const f=shotFrame(s.st,D,s.u,s.from);pose=f.pose;jump=f.jump;key='shot';if(s.u>.36&&s.u<.88)air=jump;
  if(!s.released){game.ball.p=toWorld(me,f.ball);if((!input.shoot&&s.u>.3)||s.u>.76)release()}}
 else if(game.celebrate){const c=game.celebrate;c.t+=dt;const[p,turn]=celebratePose(c.kind,D,c.t,relaxedPose(k,hypot(me.vx,me.vz),game.clock));pose=p;yawAdd=turn;key='celebrate';if(c.t>=CELEBRATE_T)game.celebrate=null}
 else if(game.phase=='dribble'){const r=dribbleStep(dt,me.profile);pose=r.pose;events=r.events;key='dribble';
  if(r.push){const F=actorFwd(me.yaw),R=actorRight(me.yaw),burst=.8+attr('speed')/400+(badge(me.profile,'step')+1)*.035;
   me.vx+=(R[0]*r.push.side+F[0]*r.push.fwd)*burst*.75;me.vz+=(R[2]*r.push.side+F[2]*r.push.fwd)*burst*.75;
   if(hasDefender()&&hypot(rival.x-me.x,rival.z-me.z)<2.2&&random()<(attr('handle')-60)/110+(badge(me.profile,'ankles')+1)*.05){game.freeze=.8;flash('Ankle breaker','#ffd23f')}}}
 else{pose=relaxedPose(k,hypot(me.vx,me.vz),game.clock);key='idle';
  if(game.phase=='pass'){const w=game.pass.t;pose=mixPose(pose,{b:[.12,0,0,.18,0,0,0,0],h:[grip([.2,1.05*k,.42],[1,.2,0],1,[0,.2,1]),grip([.2,1.05*k,.42],[-1,.2,0],-1,[0,.2,1])]},smooth(w*1.6))}}
 if(game.phase=='flight'){const ev=[];stepBall(game.ball,dt,ev);onBallEvents(ev);
  if(game.ball.age>(game.ball.scored?2.2:2.6)&&!game.celebrate&&!(game.dunk&&game.dunk.u<1)&&!(game.shot&&game.shot.u<1))endPossession()}
 if(game.phase=='pass'){const p=game.pass;p.t=min(1,p.t+dt/.6);
  const style=DATA.anims.dribbleStyle[an.dribbleStyle],c=startPoint(cycleMove(style,0)),target=toWorld(me,[c[0],c[1]*k,c[2]]);
  game.ball.p=mix3(p.from,target,p.t);game.ball.p[1]+=sin(PI*p.t)*.8;
  if(p.t>=1&&!game.over){game.phase='dribble';game.handler.reset(1)}}
 pose=me.blender.apply(key,pose,dt);
 stepFeet(me.feet,me,D,dt,events,air);
 me.J=solveSkeleton(D,toRigPose(me,pose,jump,yawAdd,me.feet));
 // HUD meter
 const s=game.shot;game.meter=s&&(s.u<1)?{u:min(s.released?s.releaseU:s.u,.76),set:SET,window:s.window,result:s.result,contest:game.contest}:null}
function updateRival(dt){
 const D=rival.character.dims;game.freeze=max(0,game.freeze-dt);
 const to=norm([hoop[0]-me.x,0,hoop[2]-me.z]),gap=min(1.15,hypot(me.x,me.z-hoop[2])*.6),goal=[clamp(me.x+to[0]*gap,-7,7),0,clamp(me.z+to[2]*gap,-5.3,5.2)];
 const contesting=(game.shot&&game.shot.u<1)||(game.dunk&&game.dunk.u<1),u=game.shot?game.shot.u:game.dunk?game.dunk.u:0;
 const speed=game.freeze>0||contesting?0:game.mode=='park'?3.1:2.7,d=sub(goal,[rival.x,0,rival.z]),l=len(d),want=l>.05?mul(d,min(speed,l*3.5)/l):[0,0,0];
 rival.vx+=clamp((want[0]-rival.vx)*5,-10,10)*dt;rival.vz+=clamp((want[2]-rival.vz)*5,-10,10)*dt;rival.x+=rival.vx*dt;rival.z+=rival.vz*dt;
 // bodies do not overlap
 const gx=rival.x-me.x,gz=rival.z-me.z,g=hypot(gx,gz);if(g<.62&&g>.001){rival.x=me.x+gx/g*.62;rival.z=me.z+gz/g*.62}
 rival.yaw=Math.atan2(me.x-rival.x,me.z-rival.z);
 const hand=contesting&&game.freeze<=0?smooth((u-.22)/.3)*smooth((1-u)/.2):0,jump=hand>0?max(0,1-((u-.66)/.24)**2)*.38*(game.contest>.2?1:0):0;
 let pose=defensePose(D.k,game.clock,hand);if(game.freeze>0)pose={b:[.34,sin(game.freeze*7)*.14,-.1,.5,.2,0,0,0],h:pose.h};
 pose=rival.blender.apply(game.freeze>0?'freeze':'guard',pose,dt);
 stepFeet(rival.feet,rival,D,dt,[],jump>.03?jump:null);
 rival.J=solveSkeleton(D,toRigPose(rival,pose,jump,0,rival.feet))}
// ---------- Menu: turntable and live animation preview
function updateMenu(dt){
 const D=me.character.dims,k=D.k,pv=game.preview,an=me.profile.animations;pv.t+=dt;
 game.turn+=game.turnV*dt;game.turnV*=Math.exp(-2.6*dt);me.x=0;me.z=1.2;me.vx=me.vz=0;me.yaw=game.turn;
 let pose,key=pv.kind,jump=0,events=[],air=null,yawAdd=0;
 if(pv.kind=='dribble'||pv.kind=='sizeup'){
  if(pv.kind=='sizeup'&&!game.sizeQueue.length&&!game.handler.queue.length&&game.handler.name=='cycle'&&pv.t>.8){game.sizeQueue=[...DATA.anims.sizeUp[an.sizeUp].moves];pv.t=-1}
  if(pv.kind=='dribble'&&game.handler.name=='cycle'&&!game.handler.queue.length&&pv.t>1.2){game.handler.queue=['cross'];pv.t=0}
  const r=dribbleStep(dt,me.profile);pose=r.pose;events=r.events}
 else if(pv.kind=='shot'){const st=shotStyle(an),u=(pv.t%(st.len+.7))/st.len;
  if(u<1){const f=shotFrame(st,D,u,[.35,1,.3]);pose=f.pose;jump=f.jump;if(u>.36&&u<.88)air=jump;game.ball.p=toWorld(me,u<.66?f.ball:[.14,st.relU*k+(u-.66)*3,st.relF+(u-.66)*4])}
  else{pose=relaxedPose(k,0,game.clock);game.ball.p=toWorld(me,[.35,1,.3])}}
 else if(pv.kind=='dunk'){const u=(pv.t%(DUNK_T+.6))/DUNK_T,f=dunkFrame(an.dunk,D,min(1,u),[.35,1,.3]);pose=f.pose;jump=f.jump;if(jump>.03)air=jump;game.ball.p=toWorld(me,u<SLAM?f.ball:[.07,max(BR,D.reach+jump-(u-SLAM)*7),.42])}
 else if(pv.kind=='celebrate'){const t=pv.t%(CELEBRATE_T+.4),kind=an.celebration=='auto'?'goggles':an.celebration,c=celebratePose(kind,D,min(t,CELEBRATE_T),relaxedPose(k,0,game.clock));pose=c[0];yawAdd=c[1];game.ball.p=[.9,BR,1.4]}
 else{const p=idlePose(k,game.clock);pose=p;game.ball.p=toWorld(me,p.ballLocal);game.ball.spin=mmul(axisAngle(UP,11*dt),game.ball.spin)}
 pose=me.blender.apply(key,pose,dt);stepFeet(me.feet,me,D,dt,events,air);
 me.J=solveSkeleton(D,toRigPose(me,pose,jump,yawAdd,me.feet))}
function update(dt){
 game.clock+=dt;stepRim(dt);
 if(game.mode=='menu')updateMenu(dt);
 else{updatePlayer(dt);if(hasDefender()){updateRival(dt);if(!game.shot)game.contest=contestAmount()}
  if(game.mode=='career'&&!game.over){game.timer=max(0,game.timer-dt);if(game.timer<=0&&game.phase=='dribble')endGame(false,'Time is up')}}
 net.step(dt,game.ball);fx.step(dt)}

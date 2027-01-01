'use strict';
const $=id=>document.getElementById(id);
const input={x:0,y:0,shoot:false,dunk:false,queue:null,sizeUp:false};
const RIM_FLAT=[hoop[0],0,hoop[2]];
function createActor(prof){const character=createCharacter();character.build(prof);
 return{x:0,z:.5,vx:0,vz:0,yaw:PI,vyaw:0,stamina:1,profile:prof,character,feet:createFeet(0,.5),blender:createBlender(),J:null,
  place(x,z,yaw){Object.assign(this,{x,z,yaw,vx:0,vz:0,vyaw:0,spin:0,back:0,held:0});this.feet=createFeet(x,z);this.feet.forEach(f=>f.p=toWorld(this,[f.s*.24,.08,0]));this.blender=createBlender()}}}
let me=createActor(profile);
let rival=createActor(sanitize({name:'RIVAL',number:23,look:{skin:'#6b3f27',hair:2},body:{heightCm:196,weightKg:98,wingspanCm:209},equipped:{top:'tank',bottom:'shorts',shoes:'high',head:'band'},
 colors:{tank:['#b3122f','#f4f4f4','#15151a'],shorts:['#b3122f','#15151a','#f4f4f4'],high:['#15151a','#b3122f','#f4f4f4'],band:['#15151a','#b3122f','#f4f4f4']}}));
const game={mode:'menu',phase:'dribble',handler:createHandler(),ball:createBall(),shot:null,drive:null,pass:null,celebrate:null,score:0,oppScore:0,streak:0,timer:0,over:false,
 hitstop:0,pulse:0,message:'',messageT:0,meter:null,clock:0,contest:0,freeze:0,squeakT:0,sizeQueue:[],
 preview:{kind:'idle',t:0},turn:0,turnV:0};
function flash(text,color=''){const e=$('msg');e.textContent=text;e.style.color=color;game.messageT=1.4}
const attr=k=>TEST_MAX?99:me.profile.attributes[k];
// ---------- Mode control
function startMode(mode){
 Object.assign(game,{mode,phase:'dribble',shot:null,drive:null,pass:null,celebrate:null,score:0,oppScore:0,streak:0,over:false,timer:0,sizeQueue:[],loop:null,meter:null,hitstop:0,pulse:0,contest:0,freeze:0});
 game.slide=null;game.handler.reset(1);me.place(0,1.2,PI);me.stamina=1;rival.place(0,-.2,0);rival.rag=null;rival.ankle=null;fx.clear();game.ball=createBall();input.shoot=false;input.queue=null;input.sizeUp=false;input.dunk=false;
 flash({practice:'Practice Court',career:'Rookie Night: first to 21',park:arcadeTarget?`Arcade: first to ${arcadeTarget}`:'Park 1v1: first to 11'}[mode])}
function enterMenu(){game.mode='menu';game.meter=null;fx.clear();me.place(0,1.2,0);game.handler.reset(1);setPreview('idle');game.ball=createBall();$('msg').textContent=''}
function setPreview(kind){game.preview={kind,t:0};game.handler.reset(1);game.shot=game.drive=game.celebrate=null;game.sizeQueue=[];me.blender=createBlender();fx.clear()}
function endGame(won,title){game.over=true;const E=window.CFG?.earn,bonus=won?(game.mode=='career'?E?.career??250:arcadeTarget?Math.round((E?.win??150)*min(1,arcadeTarget/11)):E?.win??150):0;me.profile.vc+=bonus;if(won&&game.mode=='career')me.profile.stats.careerWins++;saveProfile();
 $('endTitle').textContent=title;$('endText').textContent=won?`You earned ${bonus} VC`:'Run it back?';$('end').hidden=false}
const hasDefender=()=>game.mode=='career'||game.mode=='park'||!!window.mcDef;
// ---------- Shot and dunk
function contestAmount(){if(!hasDefender()||rival.ankle)return 0;const d=hypot(rival.x-me.x,rival.z-me.z),to=norm([-me.x,0,hoop[2]-me.z]),dr=norm([rival.x-me.x,0,rival.z-me.z]);
 return clamp((2.1-d)/1.4,0,1)*(.3+.7*max(0,dot(to,dr)))*(game.freeze>0?.25:1)}
function greenWindow(){const dist=hypot(me.x,me.z-hoop[2]),rating=dist>6.6?attr('three'):dist<2.6?attr('close'):attr('mid'),p=me.profile;
 let w=clamp(.23-dist*.019,.06,.2)*(.45+rating/99*.55);
 w*=1-game.contest*max(.3,.72-(badge(p,'deadeye')+1)*.07);
 w*=.62+.38*me.stamina;w*=1-min(.3,hypot(me.vx,me.vz)*.065);
 if(dist<=6.6&&badge(p,'midrange')>=0)w+=.0022*(badge(p,'midrange')+1);
 const gap=hypot(rival.x-me.x,rival.z-me.z),guarded=dist>6.6&&hasDefender()&&!rival.ankle&&!(rival.stun>0)?clamp((2.3-gap)/1.2,0,1):0;
 return max(.022,clamp(w,.045,.22)*(1-.55*guarded))}
const METER_T=.48,meterAt=t=>clamp(t<METER_T?t/METER_T:2-t/METER_T,0,1);
function ballLocal(){const d=sub(game.ball.p,[me.x,0,me.z]);return[dot(d,actorRight(me.yaw)),game.ball.p[1],dot(d,actorFwd(me.yaw))]}
const DUNK_RANGE=7.4; // the 3-point line
const DRIVE_RANGE=4.8; // about the free throw line
function approachSpeed(){const to=norm([-me.x,0,hoop[2]-me.z]);return me.vx*to[0]+me.vz*to[2]}
// the stick is read relative to the rim, so "up" means toward the basket from any angle
const STICK_RANGE=6.5; // just inside the 3-point line, so threes stay jump shots
const aimingRim=()=>{const n=hypot(input.x,input.y);return!(typeof cpu!='undefined'&&cpu)&&n>.35&&-input.y/n>.55};
function startDrive(kind){
 const away=norm([me.x-hoop[0],0,max(.35,me.z-hoop[2])]),dist=hypot(me.x-hoop[0],me.z-hoop[2]),at=d=>[hoop[0]+away[0]*d,hoop[2]+away[2]*d];
 const dunk=kind=='dunk',far=false,end=at(dunk?RR+.2:.45),td=dunk?(dist>2.4?dist-.5:max(min(dist,1.2),dist-.9)):dist,takeoff=at(td);
 // lean the stick left or right and the finish goes to that side of the rim
 const lean=aimingRim()?clamp(input.x,-1,1):0,shift=lean*(dunk?.22:.55);end[0]+=away[2]*shift;end[1]-=away[0]*shift;
 game.handler.reset(1);game.sizeQueue=[];game.loop=null;game.slide=null;game.shot=null;game.phase=kind;me.spin=0;me.back=0;
 const own=!(typeof cpu!='undefined'&&cpu),picks=own?myDunks():[],layPicks=own?myLayups():[];
 const layPack=layPicks.length?layPicks[random()*layPicks.length|0]:LAYUPS[me.profile.animations.layup]?me.profile.animations.layup:'finger';
 game.drive={da:DA+.09*max(0,dist-2.4),g:.14,style:picks.length?picks[random()*picks.length|0]:own&&DUNKS[me.profile.animations.dunk]?me.profile.animations.dunk:((l)=>l[random()*l.length|0])(Object.keys(DUNKS)),layPack,far,boost:.25+.09*td,kind,u:0,from:ballLocal(),start:[me.x,me.z],takeoff,end,done:false,side:me.x<-1.2?-1:me.x>1.2?1:abs(lean)>.25?Math.sign(lean):dunk?1:me.x<-.25?-1:me.x>.25?1:me.vx>0?-1:1,two:!dunk&&(layPack=='power'||random()<.15),lane:me.x<-1.2?-1:me.x>1.2?1:0,t:0,run:dunk?max(0,dist-td)/clamp(approachSpeed(),4,7):max(.13,(dist-4.2)/6),air:dunk?.5+.075*td:.36+.075*min(dist,4.2),cine:dunk&&random()<.33};me.stamina=max(0,me.stamina-(dunk?.16:.07))}
function tryDunk(){const d=hypot(me.x-hoop[0],me.z-hoop[2]);
 if(d>DUNK_RANGE)flash('Get closer to dunk');else if(attr('dunk')<70)flash('Needs 70 Driving Dunk');else if(me.stamina<.15)flash('Too tired to dunk');else startDrive('dunk')}
function startAttack(){
 const dist=hypot(me.x,me.z-hoop[2]);
 if(dist>.6&&(aimingRim()?dist<STICK_RANGE:dist<(window.sprint?DRIVE_RANGE:5)&&approachSpeed()>1)){startDrive('layup');return}
 game.handler.reset(1);game.sizeQueue=[];game.loop=null;game.slide=null;
 game.contest=contestAmount();const st=shotStyle(me.profile.animations,hypot(me.x,me.z-hoop[2])>6.6&&window.backflipMove?.on());
 game.phase='shot';game.shot={u:0,st,from:ballLocal(),released:false,window:greenWindow(),result:null};me.stamina=max(0,me.stamina-.07)}
function release(){
 const s=game.shot,b=game.ball,m=meterAt(max(0,s.mt-.015)),ok=meterAt(s.mt)>=1-s.window||m>=1-s.window,e=ok?0:(s.mt<METER_T?-1:1)*(1-s.window-m)*.4,dist=hypot(me.x,me.z-hoop[2]),contest=contestAmount();game.contest=contest;
 s.released=true;s.releaseU=meterAt(s.mt);const smothered=!ok&&cpu&&contest>.2&&random()<contest*.75,green=ok;game.phase='flight';
 Object.assign(b,{age:0,stage:0,grazed:0,scored:false,locked:false,dud:false});
 const right=norm([-(hoop[2]-b.p[2]),0,hoop[0]-b.p[0]]);b.w=mul(right,14); // backspin
 const T=clamp(.9+dist*.062,1,1.5);
 const blocked=!green&&clearBlock()&&contest>.72&&random()<(contest-.6)*(1.05-attr('close')/200);
 if(blocked){b.v=[(random()-.5)*3,-1.5,3.2];s.result='miss';flash('Blocked','#ff5d4a');sfx.floor(6);return}
 if(green){makeShot(b,T,true);s.result='green';me.profile.stats.greens++;onGreen();return}
 // not green: the closer the release, the better the odds it still drops
 const err=abs(e)-s.window,odds=clamp(.55-err*2,0,.55)*(.5+attr(dist>6.6?'three':'mid')/200)*(1-contest*.7);
 if(random()<odds){makeShot(b,T,false);s.result='make';game.messageT=0;$('msg').textContent='';return}
 b.dud=true;
 const k=1+(e<0?-1:1)*clamp(.05+err*.7,.05,.14),v=solveShot(b.p,hoop,T,b.w),side=(random()-.5)*(err*.35+.012);
 b.v=[v[0]*k-v[2]*side,v[1],v[2]*k+v[0]*side];s.result='miss';game.messageT=0;$('msg').textContent=''}
function onGreen(){
 sfx.green();game.hitstop=.12;game.pulse=1;
 const an=me.profile.animations,at=[me.x,0,me.z];
 fx.burst(an.greenFx,at,an.greenFx=='flame'?()=>game.ball.p:null);
 game.celebrate={kind:an.celebration=='auto'?['fist','goggles','turn'][random()*3|0]:an.celebration,t:0,wait:true}}
const LAYS=[[0,0,0,0,0,.58],[.28,-.05,0,0,.18,.55],[-.45,0,.05,.5,-.15,.6],[0,.14,.08,0,-.2,.4],[.2,-.35,.15,0,.3,.75],
 [-.3,.1,-.1,-.6,0,.55],[.4,.08,-.15,.35,.22,.7],[-.15,-.2,.2,-.3,.28,.45],[.1,.18,-.2,.8,-.1,.62],[-.35,-.1,0,0,-.28,.5]];
// two-foot takeoff: both feet plant together, both knees tuck
const TWO=[1,-1].map(s=>[[0,[.17*s,0,0]],[.2,[.17*s,0,.24]],[.33,[.19*s,0,.14]],[.42,[.19*s,0,.04]],[.56,[.17*s,.34,-.14]],[.72,[.17*s,.36,-.18]],[.85,[.2*s,.1,.08]],[.93,[.22*s,0,.04]],[1,[.22*s,0,.04]]]);
function layupStyle(d,D){const f=layupStyle(d,D),[x,y,z,turn,roll,T]=LAYS[d.lay??=(d.lane?[0,1]:[0,3,9])[random()*(d.lane?2:3)|0]];
 const w=sin(PI*clamp((d.u-.28)/.6,0,1)),o=[x*w*d.side,y*w,z*w],h=f.pose.h[d.side<0?1:0];
 h.w=add(h.w,o);if(d.two)f.legs=TWO.map((k,i)=>keyedV(k,d.u));f.ball=add(f.ball,o);f.pose.b[4]+=roll*w*d.side;f.pose.b[5]+=turn*w*d.side;return f}
function layupRelease(){
 const d=game.drive,b=game.ball,contest=contestAmount();d.done=true;game.phase='flight';
 Object.assign(b,{age:0,stage:0,grazed:0,scored:false,locked:false,dud:false,w:[12,0,0]});
 if(clearBlock()&&contest>.75&&random()<(contest-.6)*.8){b.v=[(random()-.5)*3,0,3];flash('Blocked','#ff5d4a');sfx.board(5);return}
 const make=random()<clamp(.5+attr('close')/190-contest*(cpu?.85:.5),.1,.98);
 const dist=hypot(me.x,me.z-hoop[2]),v=solveShot(b.p,d.far?hoop:[hoop[0],hoop[1]-.15,hoop[2]],LAYS[d.lay||0][5],b.w);
 if(make){b.v=solveShot(b.p,[hoop[0]+(random()-.5)*.16,d.far?hoop[1]:hoop[1]-.15,hoop[2]+(random()-.5)*.16],LAYS[d.lay||0][5],b.w);b.locked=true}else{b.v=d.far?[v[0]+(random()-.5)*.35,v[1],v[2]*(random()<.5?.93:1.07)]:[v[0]+(random()-.5)*1.1,v[1]-.2,v[2]*(1.1+random()*.2)];flash('Rimmed out')}}
function slam(){
 const d=game.drive,b=game.ball;d.done=true;game.phase='flight';const contest=contestAmount();
 Object.assign(b,{p:[hoop[0],hoop[1]+.09,hoop[2]],v:[0,-6.5,0],w:[3,0,0],age:0,stage:0,grazed:0,scored:false,locked:true,dud:false});b.grazed=1;
 hitRim(5.5,(random()-.5)*1.2);if(d.poster){if(!d.fell)d.fallIn=0;flash('POSTERIZED','#ffb347')}sfx.slam();game.hitstop=.11}
function onBallEvents(events){
 for(const e of events){
  if(e.type=='rim')sfx.rim(e.v);if(e.type=='board')sfx.board(e.v);if(e.type=='floor'&&game.phase=='flight')sfx.bounce(e.v);
  if(e.type=='score'){sfx.swish(e.clean);const three=hypot(me.x,me.z-hoop[2])>6.6,pts=three?3:2;game.streak++;game.score+=pts;
   me.profile.vc+=(game.shot?.result=='green'?window.CFG?.earn?.green??15:window.CFG?.earn?.basket??5);me.profile.stats.makes++;saveProfile();
   if(game.shot?.result!='green')flash(game.streak>2?`${game.streak} in a row`:e.clean?'Swish':'Bucket','#ffb347')}}}
function endPossession(){
 const b=game.ball;if(!b.scored){game.streak=0;if(game.mode=='park'){game.oppScore++}}
 game.phase='pass';game.pass={t:0,from:[...b.p]};game.shot=null;game.drive=null;game.celebrate=null;b.locked=false;
 if(!game.over){if(game.mode=='park'&&game.score>=capOf())endGame(true,'You win the park run');else if(game.mode=='park'&&game.oppScore>=capOf())endGame(false,'Rival wins');
  else if(game.mode=='career'&&game.score>=21)endGame(true,'Rookie Night: cleared');}}
// ---------- Contact dunk: defender becomes a muscle-damped physics body
const cpuBall=()=>typeof cpu!='undefined'&&cpu;
// a block needs a hand on the ball, with the defender between the ball and the rim
function clearBlock(){if(!hasDefender()||!rival.J||rival.rag||rival.ankle)return false;const b=game.ball.p;
 const ahead=(rival.x-b[0])*(hoop[0]-b[0])+(rival.z-b[2])*(hoop[2]-b[2])>0;
 return ahead&&rival.J.arms.some(a=>len(sub(a[2],b))<.6)}
let lastFall=1;
function posterize(){
 const d=game.drive;if(d.hit||d.kind!='dunk'||!hasDefender()||rival.rag||rival.ankle||d.u<max(.36,(d.uMeet||0)-.04)||d.u>SLAM)return;
 const gap=hypot(rival.x-me.x,rival.z-me.z);if(gap>.75&&!(d.u>=(d.uMeet?d.uMeet+.02:.57)&&gap<1.3))return;d.hit=true;
 const f=norm([hoop[0]-me.x,0,hoop[2]-me.z]),s=(rival.x-me.x)*f[2]-(rival.z-me.z)*f[0]<0?-1:1;
 d.poster=true;d.side3=d.side||s;d.uHit=d.u;game.hitstop=.05;sfx.floor(9);d.cine=false}
function startFall(d,A=me,B=rival){const me=A,rival=B;
 const f=norm([hoop[0]-d.start[0],0,hoop[2]-d.start[1]]),s=d.side3;d.fell=true;d.fallIn=null;
 rival.yaw=Math.atan2(me.x-rival.x,me.z-rival.z);rival.vx=rival.vz=0;lastFall=1-lastFall;
 // land a little behind the hoop, off to the side the dunk came from
 rival.rag={t:0,clip:FALLS[lastFall],dir:norm([f[2]*s,0,-f[0]*s]),y:rival.air||0,from:rival.J&&rival.J.bones.slice(),rate:lastFall?.9:1,
  land:[clamp(hoop[0]+f[0]*1.7+f[2]*s*1.1,-7,7),clamp(hoop[2]+f[2]*1.7-f[0]*s*1.1,-5,5.2)]};rival.air=0;
 if(lastFall){const r=rival.rag;r.yaw0=rival.yaw;r.yaw1=Math.atan2(f[0],f[2]);r.dir=f}}
// in the air together: chest to chest, both arms up for the ball
function hangStep(dt,D,A=me,B=rival,dd=game.drive,ball=game.ball.p){const me=A,rival=B;
 const d=dd,f=norm([hoop[0]-d.start[0],0,hoop[2]-d.start[1]]),k=min(1,dt*18),GAP=.56,K=D.k;
 d.stick=min(1,(d.stick||0)+dt/.08);
 const sx=f[2]*d.side3*.38,sz=-f[0]*d.side3*.38;rival.x+=(me.x+f[0]*GAP+sx-rival.x)*d.stick;rival.z+=(me.z+f[2]*GAP+sz-rival.z)*d.stick;rival.vx=rival.vz=0;
 const ahead=(rival.x-me.x)*f[0]+(rival.z-me.z)*f[2];if(ahead<GAP){rival.x+=f[0]*(GAP-ahead);rival.z+=f[2]*(GAP-ahead)}
 rival.yaw=Math.atan2(me.x-rival.x,me.z-rival.z);if(d.fallIn==null)rival.air+=(max(.35,d.jump||0)-rival.air)*k;
 const reach={b:[.02,0,0,-.08,0,0,0,-.35],h:[1,-1].map(s=>({w:[s*.22*K,2.22*K,.35],f:[0,1,.2],n:[0,0,1],pole:[s,0,.3]}))};
 stepFeet(rival.feet,rival,D,dt,[],rival.air);
 rival.J=solveSkeleton(D,toRigPose(rival,rival.blender.apply('meet',reach,dt),rival.air,0,rival.feet));
 if((d.u>.42&&len(sub(ball,[hoop[0],hoop[1]+.09,hoop[2]]))<1.55)||(d.fallIn!=null&&(d.fallIn-=dt)<=0))startFall(d,me,rival)}
function ragdollStep(dt,D,B0=rival,M0=me,dd=game.drive){const rival=B0,me=M0; // plays the fall, holds, then gets back up
 const r=rival.rag;r.t+=dt*(r.t<1.4?.52:.8);
 if(r.yaw1!=null){const a=r.yaw1-r.yaw0;rival.yaw=r.yaw0+Math.atan2(sin(a),cos(a))*smooth(r.t/.35)}
 const FALL=r.clip,n=FALL.f.length-1,u=min(n,(r.t<.45?r.t*2.3:r.t+.585)*r.rate/FALL.dur*n),i=u|0,a=FALL.f[i],b=FALL.f[min(n,i+1)],v=a.map((x,j)=>mix(x,b[j],u-i));
 const{limbs}=D.parts||(D.parts=bodyParts(D)),A=limbs[1],C=limbs[-1],P=D.pelvis,L=D.legU+D.legL,Y=basis(rival.yaw);
 const bind=[[0,P,0],[0,P+D.waist,0],[0,D.top+.06,0],A.sh,A.el,A.wr,C.sh,C.el,C.wr,A.hip,A.kn,A.an,C.hip,C.kn,C.an];
 const R=bind.map((_,q)=>{let[x,y,z,w]=v.slice(3+q*4,7+q*4);const l=hypot(x,y,z,w);x/=l;y/=l;z/=l;w/=l;
  let m=[[1-2*(y*y+z*z),2*(x*y+w*z),2*(x*z-w*y)],[2*(x*y-w*z),1-2*(x*x+z*z),2*(y*z+w*x)],[2*(x*z+w*y),2*(y*z-w*x),1-2*(x*x+y*y)]];
  const d=FALL.dirs[q];if(d)m=mmul(m,align(q==5?A.dir:q==8?C.dir:sub(bind[q+1],bind[q]),d));return mmul(Y,m)});
 const slide=.7*(1-Math.exp(-3*r.t)),base=[rival.x+r.dir[0]*slide,0,rival.z+r.dir[2]*slide],pos=[add(base,rot(Y,[v[0]*L,v[1]*P,v[2]*L]))];
 const from=(q,p)=>pos[q]=add(pos[p],rot(R[p],sub(bind[q],bind[p])));
 from(1,0);from(2,1);for(const q of[3,6]){from(q,1);from(q+1,q);from(q+2,q+1)}for(const q of[9,12]){from(q,0);from(q+1,q);from(q+2,q+1)}
 const w=smooth(r.t);if(r.t<1||!r.off)r.off=[(r.land[0]-pos[0][0])*w,(r.land[1]-pos[0][2])*w];let[ox,oz]=r.off;const dv=dd;
 if(dv&&dv.u<1&&r.t<.7){const f=norm([hoop[0]-dv.start[0],0,hoop[2]-dv.start[1]]),a=(pos[0][0]+ox-me.x)*f[0]+(pos[0][2]+oz-me.z)*f[2];if(a<.6){ox+=f[0]*(.6-a);oz+=f[2]*(.6-a)}}for(const p of pos){p[0]+=ox;p[2]+=oz}
 const lift=max(0,.1-Math.min(...pos.map(p=>p[1])))+r.y*max(0,1-(r.t/.4)**2);for(const p of pos)p[1]+=lift;
 const up=smooth(clamp((r.t+.4-FALL.dur/r.rate+.1)/.35,0,1)),enter=r.from?1-smooth(r.t/.18):0;
 // stand up where the body came to rest
 if(up>0&&!r.end){r.from=null;r.end=[clamp(pos[0][0],-7,7),clamp(pos[0][2],-5,5.2)]}
 const keep=[rival.x,rival.z];if(r.end){rival.x=r.end[0];rival.z=r.end[1]}
 stepFeet(rival.feet,rival,D,dt,[],null);
 const J=solveSkeleton(D,toRigPose(rival,defensePose(D.k,game.clock,0),0,0,rival.feet)),B=J.bones;
 for(let q=0;q<15;q++){const o=q*16,src=enter>0?r.from:B,w=max(up,enter),col=c=>[src[o+c*4],src[o+c*4+1],src[o+c*4+2]],old=[col(0),col(1),col(2)],was=add(rot(old,bind[q]),col(3));
  const x=norm(mix3(R[q][0],old[0],w)),y0=mix3(R[q][1],old[1],w),y=norm(sub(y0,mul(x,dot(x,y0)))),m=[x,y,cross(x,y)],p=mix3(pos[q],was,w);
  B.set([...m[0],0,...m[1],0,...m[2],0,...sub(p,rot(m,bind[q])),1],o)}
 J.pelvis=mix3(pos[0],J.pelvis,up);J.head=mix3(pos[2],J.head,up);rival.J=J;
 if(up>=1)rival.rag=null;else{rival.x=keep[0];rival.z=keep[1]}}
// ---------- Player update
const burstPower=b=>b.t<.06||b.t>1.8?0:min(1,(b.t-.06)/.14)*smooth(min(1,(1.8-b.t)/.45));
function startBurst(name,hand){
 // side drive: only a crossover out of a standstill, never while running or chaining moves
 const chaining=!!me.sideRun,still=hypot(me.vx,me.vz)<.8&&game.clock-(me.movedAt??-9)>.6;me.movedAt=game.clock;me.burst=me.sideRun=null;
 me.chain=0;me.pend=(still||chaining)&&/^(cross|wide|behind)/.test(name);
 // the defender reads it late, then sprints to recover
 if(!cpuBall()&&hasDefender()){rival.lag=(/cross|between|behind|wrap|wide/.test(name)?.42:.25)+random()*.15+max(0,attr('speed')-75)/400;rival.recover=1.6}}
// 3.8 m/s over half a second carries about 4 feet
function sideDrive(dir){me.burst={t:0,dir,v:3.2};me.sideRun=dir;me.chain=0}
function movePlayer(dt,locked){
 me.chain=max(0,(me.chain||0)-dt);if(me.pend&&game.handler.name=='cycle'){me.pend=false;me.chain=.5}
 if(me.chain&&!locked&&game.phase=='dribble'&&abs(input.x)>.25){const b=norm([me.x,0,me.z-hoop[2]]);sideDrive(mul([b[2],0,-b[0]],Math.sign(input.x)))}
 const back=norm([me.x,0,me.z-hoop[2]]),side=[back[2],0,-back[0]];
 const top=(2.7+attr('speed')/99*1.7)*(.7+.3*me.stamina)*(window.cpuSkill!=null&&cpu?.84+.2*window.cpuSkill:1),move=game.handler.name;
 const slow=locked?0:move=='hesi'&&game.handler.t<.3?.55:1;
 let gx=(side[0]*input.x+back[0]*input.y)*top*slow,gz=(side[2]*input.x+back[2]*input.y)*top*slow;
 const B=me.burst;if(B){B.t+=dt;const e=burstPower(B);if(game.phase!='dribble'||B.t>1.8||abs(input.x)<.2)me.burst=null;else{gx=B.dir[0]*B.v*e;gz=B.dir[2]*B.v*e}}
 const a=locked?2.5:me.burst?16:move!='cycle'?7:9;me.vx+=clamp((gx-me.vx)*a,-18,18)*dt;me.vz+=clamp((gz-me.vz)*a,-18,18)*dt;
 const W_=window.mcB||[-7,7,-5,5.2];me.x=clamp(me.x+me.vx*dt,W_[0],W_[1]);me.z=clamp(me.z+me.vz*dt,W_[2],W_[3]);
 const sp=hypot(me.vx,me.vz),drain=1-(badge(me.profile,'tireless')+1)*.1;
 me.stamina=1;
 if(!me.spin)me.face=me.yaw;
  const S=me.sideRun;if(S&&!me.burst)me.sideRun=null; // drive done: face the rim again
 let dy=(me.sideRun?Math.atan2(S[0],S[2]):Math.atan2(hoop[0]-me.x,hoop[2]-me.z))-me.face;dy=Math.atan2(sin(dy),cos(dy));
 me.vyaw+=(dy*121-22*me.vyaw)*dt;me.face+=me.vyaw*dt;
 turnBack(dt);const turn=me.face+me.spin-me.yaw;me.yaw+=turn;
 // the live dribble turns with the body
 if(turn&&game.phase=='dribble')for(const p of[game.handler.release,game.handler.floor])if(p){const x=p[0]-me.x,z=p[2]-me.z;p[0]=me.x+x*cos(turn)+z*sin(turn);p[2]=me.z-x*sin(turn)+z*cos(turn)}
 game.squeakT-=dt;if(game.squeakT<0&&sp>2.5&&random()<dt*2){sfx.squeak();game.squeakT=.5}}
// back = 0 facing the rim, +-1 backing down (the sign is the spin direction), +-2 finishing the 360
function turnBack(dt){const mine=!(typeof cpu!='undefined'&&cpu),live=mine&&game.phase=='dribble';me.spin=me.spin||0;me.back=me.back||0;
 me.cool=max(0,(me.cool||0)-dt); // 5 s wait between backward spin moves
 if(!live){if(me.back)me.cool=5;me.back=0;me.held=0;if(me.spin){const a=Math.atan2(sin(me.spin),cos(me.spin));me.spin=abs(a)<.03?0:a*max(0,1-dt*14)}return}
 if(abs(me.back)==2){const s=me.back/2;me.spin+=s*10*dt;if(me.spin*s>=2*PI){me.spin=0;me.back=0;me.cool=5}return}
 const was=me.back;
 me.held=input.y>.6?(me.held||0)+dt:0;
 if(!me.back&&!me.cool&&me.held>.18)me.back=input.x>.15?-1:input.x<-.15?1:game.handler.hand||1;
 if(me.back&&input.y<.3)me.back=abs(me.spin)>1.4?me.back*2:0;
 if(abs(me.back)<2){me.spin+=(me.back*PI*.92-me.spin)*min(1,dt*(me.back?4.5:9));if(!me.back&&abs(me.spin)<.02)me.spin=0}
 if(was&&!me.back)me.cool=5}
function startMove(name){game.handler.queue=[name];me.stamina=max(0,me.stamina-.035)}
// Run the dribble and return this frame's pose, events and ball position
function dribbleStep(dt,prof){
 const k=me.character.dims.k,style=DATA.anims.dribbleStyle[prof.animations.dribbleStyle];
 if(game.sizeQueue.length&&!game.handler.queue.length&&game.handler.name=='cycle')game.handler.queue=[game.sizeQueue.shift()];
 const r=game.handler.step(dt,me,k,style);
 for(const e of r.events)if(e=='bounce'&&game.mode!='menu'&&ui.screen=='play'&&document.getElementById('sel')?.hidden!==false)sfx.dribble();
 game.ball.p=[...game.handler.world];game.ball.w=[9,0,0];game.ball.spin=mmul(axisAngle(actorRight(me.yaw),-7*dt),game.ball.spin);
 return r}
// push a dribbled ball out of the torso and legs
function clearBody(p,J){const away=(a,c,r)=>{const d=sub(c,a),t=clamp(dot(sub(p,a),d)/(dot(d,d)||1),0,1),q=add(a,d,t),o=sub(p,q),l=len(o),need=r+BR*.85;if(l<need&&l>1e-4){const n=add(q,o,need/l);p[0]=n[0];p[1]=n[1];p[2]=n[2]}};
 for(let n=0;n<2;n++){away(J.pelvis,J.neck,.14);for(const[hip,kn,an]of J.legs){away(hip,kn,.08);away(kn,an,.055)}}}
function updatePlayer(dt){me.cap=null;
 const D=me.character.dims,k=D.k,an=me.profile.animations;let pose,key,jump=0,yawAdd=0,events=[],air=null,legs=null;
 const driving=()=>game.drive&&game.drive.u<1;
 if(input.queue){if(game.phase=='dribble'){const m=input.queue;game.sizeQueue=[];
   game.loop=null;game.slide=null;game.handler.queue=[m];me.stamina=max(0,me.stamina-.035)}input.queue=null}
 if(input.sizeUp){if(game.phase=='dribble'&&!game.sizeQueue.length){game.loop=null;game.slide=null;game.sizeQueue=[...DATA.anims.sizeUp[an.sizeUp].moves];game.handler.queue=[game.sizeQueue.shift()]}input.sizeUp=false}
 if(input.dunk){if(game.phase=='dribble'&&!game.over)tryDunk();input.dunk=false}
 if(input.shoot&&game.phase=='dribble'&&!game.over)startAttack();
 const busy=game.phase=='shot'||driving()||(game.shot&&game.shot.u<1);
 if(!driving()&&!(game.shot&&game.shot.u>.36&&game.shot.u<.88))movePlayer(dt,busy);
 if(driving()){const d=game.drive,dunk=d.kind=='dunk';const T=dunk?DUNK_T:LAYUP_T,o=dunk?.34:.42;d.t+=dt*(dunk?1.22:1);const air=max(.34,d.air),R=dunk?max(0,d.g-DG):0,u0=R?.08:0,running=d.t<R;
  const span=(t0,len,a,b)=>a+(b-a)*clamp((d.t-t0)/len,0,1),F=d.air,G=.22;
  d.u=min(1,dunk?(running?u0*d.t/R:d.t<d.g?u0+(.34-u0)*(d.t-R)/(d.g-R):d.t<d.g+d.da?.34+(SLAM+.001-.34)*(d.t-d.g)/d.da:SLAM+(1-SLAM)*(d.t-d.g-d.da)/(DUNK_T-DG-DA)):d.t<d.run?.42*d.t/d.run:d.u<LAYUP_RELEASE?.42+(LAYUP_RELEASE-.42)*min(1,(d.t-d.run)/air):d.u+dt/T);
  const off=dunk?.34:.42,top=dunk?.62:1,w=clamp((d.u-off)/(top-off),0,1),q=!dunk?mix3([d.start[0],0,d.start[1]],[d.end[0],0,d.end[1]],min(1,d.t/(d.run+max(.34,d.air)))):d.u<off?mix3([d.start[0],0,d.start[1]],[d.takeoff[0],0,d.takeoff[1]],min(1,d.t/d.g)):mix3([d.takeoff[0],0,d.takeoff[1]],[d.end[0],0,d.end[1]],w);
  // Layups: keep steering while off the ground; the drift stays after landing
  if(!dunk){d.drift=d.drift||[0,0,0,0];const m=d.drift;
   if(d.jump>.03&&!(typeof cpu!='undefined'&&cpu)){const n=norm([d.start[0]-hoop[0],0,max(.35,d.start[1]-hoop[2])]),ease=min(1,dt*10);
    m[2]+=((n[2]*input.x+n[0]*input.y)*3.2-m[2])*ease;m[3]+=((-n[0]*input.x+n[2]*input.y)*3.2-m[3])*ease;m[0]+=m[2]*dt;m[1]+=m[3]*dt}
   q[0]=clamp(q[0]+m[0],-7,7);q[2]=clamp(q[2]+m[1],-5,5.2)}
  let recoil=0;if(dunk&&d.uHit){const k=clamp((d.u-d.uHit)/max(.08,SLAM-d.uHit),0,1);recoil=k<.35?sin(k/.35*PI/2):max(0,1-(k-.35)/.65);
   if(d.fell)d.push=min(.9,(d.push||0)+dt*6);const back=(d.push||0)+.42*recoil+.22*clamp((d.u-SLAM)/.15,0,1),n=norm([hoop[0]-d.takeoff[0],0,hoop[2]-d.takeoff[1]]);q[0]-=n[0]*back;q[2]-=n[2]*back}
  const vk=running?1:.25;me.vx=(q[0]-me.x)/dt*vk;me.vz=(q[2]-me.z)/dt*vk;me.x=q[0];me.z=q[2];me.yaw=Math.atan2(hoop[0]-me.x,hoop[2]-me.z);me.vyaw=0;
  const f=dunk?dunkFrame(d.style,D,d.u,d.from,d.blocked,d.boost):layupFrame(D,d.u,d.from,d.side,d.layPack);pose=f.pose;if(recoil){pose={...pose,b:pose.b.slice()};pose.b[3]-=.32*recoil}jump=f.jump;d.jump=jump;key=d.kind;legs=running?null:f.legs;
  posterize();if(d.t<.03)flash(dunk?DUNKS[d.style].name:(LAYUPS[d.layPack]||LAYUPS.finger).name,'#ffb347');
  if(!d.done){game.ball.p=toWorld(me,f.ball);if(dunk&&d.u>=SLAM)slam();else if(!dunk&&d.u>=(f.release||LAYUP_RELEASE))layupRelease()}
  if(!dunk&&d.done&&d.u>=.92){d.u=1; // feet down: hand control straight back, keeping momentum
   const m=d.drift,n=norm([d.start[0]-hoop[0],0,max(.35,d.start[1]-hoop[2])]),steer=hypot(m[2],m[3])>.3;
   me.vx=steer?m[2]:-n[0]*1.8;me.vz=steer?m[3]:-n[2]*1.8;me.feet.forEach(f=>{f.t=1;f.local=null})}
  else if(d.u>=1){me.vx=me.vz=0;if(d.stumble)me.vx=(me.x<0?-1:1)*1.2,me.vz=-2;me.feet.forEach(f=>{f.t=1;f.local=null})}}
 else if(game.shot&&game.shot.u<1){const s=game.shot,len=s.st.len;s.u=min(s.released?1:SET,s.u+dt/len);if(!s.released)s.mt=(s.mt||0)+dt;
  const f=shotFrame(s.st,D,s.u,s.from);pose=f.pose;jump=f.jump;legs=f.legs;key='shot';if(s.u>.36&&s.u<.88)air=jump;
  if(!s.released){game.ball.p=toWorld(me,f.ball);if((!input.shoot&&s.mt>.12)||s.mt>METER_T*2)release()}}
 else if(game.celebrate){const c=game.celebrate;c.t+=dt;const[p,turn]=celebratePose(c.kind,D,c.t,relaxedPose(k,hypot(me.vx,me.vz),game.clock));pose=p;yawAdd=turn;key='celebrate';if(c.t>=(c.kind=='stare'?.8:CELEBRATE_T))game.celebrate=null}
 else if(game.phase=='dribble'){const h0=game.handler.hand||1,n0=game.handler.name,t0=game.handler.t;
  const r=dribbleStep(dt,me.profile);pose=r.pose;events=r.events;key='dribble'+game.handler.count;
  const nm=game.handler.name;if(nm!='cycle'&&(nm!==n0||game.handler.t<t0))startBurst(nm,h0);
  if(me.burst){const e=burstPower(me.burst);pose={b:pose.b.map((v,i)=>i==0?v+.07*e:i==3?v+.14*e:v),h:pose.h}}
  if(r.finished&&!game.handler.queue.length&&!game.sizeQueue.length&&game.loop)startMove(game.loop);
  if(r.push&&game.handler.name=='snatch')game.sb=.4;
  if(game.sb>0){const F=actorFwd(me.yaw),v=9.5*game.sb/.4*dt;game.sb-=dt;me.x=clamp(me.x-F[0]*v,-7,7);me.z=clamp(me.z-F[2]*v,-5,5.2)}
  // Dribble moves carry the player: metres sideways (toward the new hand) and forward
  if(r.push){const go={cross:[1.3,.15],between:[1,.3],behind:[1.2,.3],hesi:[0,.7]}[game.handler.name];
   if(go)game.slide={side:Math.sign(r.push.side)*go[0],fwd:go[1],t:0}}
  if(game.slide){const g=game.slide,T=.32,ease=t=>(1-Math.cos(PI*min(t,T)/T))/2,part=ease(g.t+dt)-ease(g.t);g.t+=dt;
   const F=actorFwd(me.yaw),R=actorRight(me.yaw),x=me.x,z=me.z;
   me.x=clamp(x+(R[0]*g.side+F[0]*g.fwd)*part,-7,7);me.z=clamp(z+(R[2]*g.side+F[2]*g.fwd)*part,-5,5.2);
   for(const p of[game.handler.release,game.handler.floor])if(p){p[0]+=me.x-x;p[2]+=me.z-z}
   if(g.t>=T)game.slide=null}
  if(r.push){const F=actorFwd(me.yaw),R=actorRight(me.yaw),burst=.8+attr('speed')/400+(badge(me.profile,'step')+1)*.035;
   me.vx+=(R[0]*r.push.side+F[0]*r.push.fwd)*burst*.75;me.vz+=(R[2]*r.push.side+F[2]*r.push.fwd)*burst*.75;
   if(hasDefender()&&hypot(rival.x-me.x,rival.z-me.z)<2.2&&random()<AK.chance){if(!rival.ankle&&!rival.rag&&rival.J){startAnkle(rival,rival.character.dims);flash('Ankle breaker','#ffd23f')}}}}
 else{pose=relaxedPose(k,hypot(me.vx,me.vz),game.clock);key='idle';
  if(game.phase=='pass'){const w=game.pass.t;pose=mixPose(pose,{b:[.12,0,0,.18,0,0,0,0],h:[grip([.2,1.05*k,.42],[1,.2,0],1,[0,.2,1]),grip([.2,1.05*k,.42],[-1,.2,0],-1,[0,.2,1])]},smooth(w*1.6))}}
 if(game.phase=='flight'){const ev=[];stepBall(game.ball,dt,ev);onBallEvents(ev);
  if(game.ball.age>(game.ball.scored?2.2:2.6)&&!game.celebrate&&(!rival.rag||window.quickBall())&&!me.ankle&&!(game.drive&&game.drive.u<1)&&!(game.shot&&game.shot.u<1))endPossession()}
 if(game.phase=='pass'){const p=game.pass;p.t=min(1,p.t+dt/.6);
  const style=DATA.anims.dribbleStyle[an.dribbleStyle],c=startPoint(cycleMove(style,0)),target=toWorld(me,[c[0],c[1]*k,c[2]]);
  game.ball.p=mix3(p.from,target,p.t);game.ball.p[1]+=sin(PI*p.t)*.8;
  if(p.t>=1&&!game.over){game.phase='dribble';game.handler.reset(1)}}
 pose=me.blender.apply(key,pose,dt);
 stepFeet(me.feet,me,D,dt,events,air);
 if(legs)placeLegs(me,D,legs,jump);
 const rq=toRigPose(me,pose,jump,yawAdd,me.feet);me.J=solveSkeleton(D,rq);
 // dunks: the ball rides in the palm of the dunking hand
 const dd=game.drive;if(dd&&dd.kind=='dunk'&&!dd.done){const h=rq.arms[0],f=norm(h.finger),p=norm(sub(h.palm,mul(f,dot(f,h.palm))));
  game.ball.p=mix3(game.ball.p,add(add(me.J.arms[0][2],f,.07),p,BR+.018),smooth((dd.u-.2)/.16))}
 // crouch cross: the ball sits in the palm whenever that hand has it
 const gr=game.handler.grab;if(game.phase=='dribble'&&gr){const h=rq.arms[gr.i],f=norm(h.finger),p=norm(sub(h.palm,mul(f,dot(f,h.palm)))),at=add(add(me.J.arms[gr.i][2],f,.07),p,BR+.018);
  if(gr.held){game.grabOff=sub(at,game.ball.p);game.ball.p=at}else if(game.grabOff)game.ball.p=add(game.ball.p,game.grabOff,1-smooth(gr.k));
  game.ball.p[1]=max(BR,game.ball.p[1])}
 const mc=game.handler.mc;if(game.phase=='dribble'&&mc&&DATA.anims.dribbleStyle[me.profile.animations.dribbleStyle]?.pack=='mc'&&!/crouch|wide/i.test(mc.id)){
  const b=game.ball,i=mc.hand,h=rq.arms[i],f=norm(h.finger),p=norm(sub(h.palm,mul(f,dot(f,h.palm)))),at=add(add(me.J.arms[i][2],f,.07),p,BR+.018);
  if(mc.held){game.mcOff=sub(at,b.p);game.mcFree=0;b.p=at}
  else{game.mcFree=(game.mcFree||0)+dt;if(game.mcOff)b.p=add(b.p,game.mcOff,1-smooth(game.mcFree/.14));b.p=mix3(b.p,at,smooth((.3-len(sub(at,b.p)))/.2))}
  clearBody(b.p,me.J);b.p[1]=max(BR,b.p[1])}
 if(me.J.ball&&me.cap&&game.drive&&!game.drive.done)game.ball.p=mix3(game.ball.p,me.J.ball,me.cap.w);
 // HUD meter
 const s=game.shot;game.meter=s&&(s.u<1)?{u:s.released?s.releaseU:meterAt(s.mt||0),style:me.profile.animations.meter,window:s.window,result:s.result,contest:game.contest}:null}
function updateRival(dt){
 const D=rival.character.dims;game.freeze=max(0,game.freeze-dt);
 if(rival.rag){ragdollStep(dt,D);return}
 if(rival.ankle){stepAnkle(rival,D,dt);return}
 const dk=game.drive;
 if(dk&&dk.kind=='dunk'&&dk.hit&&!dk.fell&&hasDefender()){hangStep(dt,D);return}
 if(!cpuBall()&&dk&&dk.kind=='dunk'&&dk.u<1&&!dk.hit&&hasDefender()){
  if(!dk.meet){const [tx,tz]=dk.takeoff,ex=dk.end[0]-tx,ez=dk.end[1]-tz,L=hypot(ex,ez)||1,fx=ex/L,fz=ez/L;
   const along=(rival.x-tx)*fx+(rival.z-tz)*fz,m=clamp(along,L*.35,max(L*.35,L-.5)),side=(rival.x-tx)*fz-(rival.z-tz)*fx<0?-1:1;
   dk.meet=[clamp(tx+fx*m+fz*side*.3,-7,7),clamp(tz+fz*m-fx*side*.3,-5.3,5.2)];dk.uMeet=.34+(SLAM-.34)*m/L;dk.rivalFrom=[rival.x,rival.z]}
  const p=clamp((dk.u-.28)/max(.08,dk.uMeet-.31),0,1),[ax,az]=dk.rivalFrom;
  rival.x=mix(ax,dk.meet[0],p);rival.z=mix(az,dk.meet[1],p);rival.vx=rival.vz=0;rival.yaw=Math.atan2(me.x-rival.x,me.z-rival.z);
  const j=smooth(min(1,p*1.8)),K=D.k,reach={b:[.02,0,0,.04,0,0,0,-.3],h:[1,-1].map(s=>({w:[s*.22*K,2.22*K,.35],f:[0,1,.2],n:[0,0,1],pole:[s,0,.3]}))};
  rival.air=.45*j;stepFeet(rival.feet,rival,D,dt,[],rival.air>.03?rival.air:null);
  rival.J=solveSkeleton(D,toRigPose(rival,rival.blender.apply('meet',p>0?reach:defensePose(K,game.clock,0),dt),rival.air,0,rival.feet));return}
 rival.air=0;
 const to=norm([hoop[0]-me.x,0,hoop[2]-me.z]),gap=clamp(.78+hypot(me.x,me.z-hoop[2])*.07,.82,1.2);
 // stay between the ball and the rim, shaded a step toward the dribble hand so a crossover has to beat the feet
 const handSide=game.handler?.hand||1,cut=game.handler&&game.handler.name!='cycle'?.22*handSide:0,side=[-to[2],0,to[0]];
 const goal=[clamp(me.x+to[0]*gap+side[0]*cut,-7,7),0,clamp(me.z+to[2]*gap+side[2]*cut,-5.3,5.2)];
 const contesting=(game.shot&&game.shot.u<1)||(game.drive&&game.drive.u<1),u=game.shot?game.shot.u:game.drive?game.drive.u:0;
 const moving=game.handler&&game.handler.name!='cycle';
 if(moving)rival.react=Math.min(.28,(rival.react||0)+dt);else rival.react=Math.max(0,(rival.react||0)-dt*2);
 const react=moving?clamp((rival.react||0)/.18, .35, 1):1;
 const speed=game.freeze>0||contesting?0:(2.7+attr('speed')/99*1.45)*react*(game.mode=='park'?1.02:.96)*(window.cpuSkill==null?1:.86+.18*window.cpuSkill)*(rival.recover>0?1.25:1)*(window.DIFF?.speed??1),d=sub(goal,[rival.x,0,rival.z]),beaten=rival.lag>0?(rival.lag-=dt,.2):1,l=len(d),want=l>.05?mul(d,min(speed*beaten,l*3.4)/l):[0,0,0];
 // shuffle: lateral slides stay quicker than closing out straight ahead
 const lat=want[0]*side[0]+want[2]*side[2],fwd=want[0]*to[0]+want[2]*to[2];
 rival.vx+=clamp((side[0]*lat*1.08+to[0]*fwd*.62-rival.vx)*8,-8.5,8.5)*dt;rival.vz+=clamp((side[2]*lat*1.08+to[2]*fwd*.62-rival.vz)*8,-8.5,8.5)*dt;rival.x+=rival.vx*dt;rival.z+=rival.vz*dt;
 const gx=rival.x-me.x,gz=rival.z-me.z,g=hypot(gx,gz);if(g<.8&&g>.001){const push=(.8-g)/g,into=max(0,(me.vx*gx+me.vz*gz)/g);rival.x+=gx*push*.62;rival.z+=gz*push*.62;if(!window.flipping?.()){me.x-=gx*push*.38;me.z-=gz*push*.38;if(into>.7){me.vx*=.42;me.vz*=.42;rival.vx-=gx/g*into*.18;rival.vz-=gz/g*into*.18;rival.bump=.18}}}
 rival.bump=Math.max(0,(rival.bump||0)-dt);
 const look=game.phase=='flight'||game.phase=='pass'?game.ball.p:[me.x,0,me.z];rival.yaw=Math.atan2(me.x-rival.x,me.z-rival.z)+(game.phase=='flight'||game.phase=='pass'?.35:0);
 const hand=contesting&&game.freeze<=0?smooth((u-.18)/.28)*smooth((1-u)/.22):.12,jump=hand>.4?max(0,1-((u-.66)/.24)**2)*.42*(game.contest>.2?1:0):0;
 const blocking=rival.act&&rival.act.type=='block',bp=blocking?blockPose(D.k,rival.act.t):null;
 let pose=bp||defensePose(D.k,game.clock,hand);if(game.freeze>0)pose={b:[.34,sin(game.freeze*7)*.14,-.1,.5,.2,0,0,0],h:pose.h};
 if(rival.bump>0&&!blocking){pose={b:[...pose.b],h:pose.h};pose.b[0]+=.06;pose.b[3]+=.12}
 pose=rival.blender.apply(game.freeze>0?'freeze':blocking?'block':'guard',pose,dt);
 const up=max(jump,bp?bp.jump:0);rival.stanceW=contesting?.42:.5;rival.stanceF=.07;stepFeet(rival.feet,rival,D,dt,[],up>.03?up:null);
 rival.J=solveSkeleton(D,toRigPose(rival,pose,up,0,rival.feet))}
// ---------- Menu: turntable and live animation preview
function updateMenu(dt){
 const D=me.character.dims,k=D.k,pv=game.preview,an=me.profile.animations;pv.t+=dt;
 game.turn+=game.turnV*dt;game.turnV*=Math.exp(-2.6*dt);me.x=0;me.z=1.2;me.vx=me.vz=0;me.yaw=game.turn;
 let pose,key=pv.kind,jump=0,events=[],air=null,yawAdd=0,legs=null;
 if(pv.kind=='dribble'||pv.kind=='sizeup'){
  if(pv.kind=='sizeup'&&!game.sizeQueue.length&&!game.handler.queue.length&&game.handler.name=='cycle'&&pv.t>.8){game.sizeQueue=[...DATA.anims.sizeUp[an.sizeUp].moves];pv.t=-1}
  if(pv.kind=='dribble'&&game.handler.name=='cycle'&&!game.handler.queue.length&&pv.t>1.2){game.handler.queue=['cross'];pv.t=0}
  const r=dribbleStep(dt,me.profile);pose=r.pose;events=r.events}
 else if(pv.kind=='shot'){const st=shotStyle(an),u=(pv.t%(st.len+.7))/st.len;
  if(u<1){const f=shotFrame(st,D,u,[.35,1,.3]);pose=f.pose;jump=f.jump;legs=f.legs;if(u>.36&&u<.88)air=jump;game.ball.p=toWorld(me,u<.66?f.ball:[.14,st.relU*k+(u-.66)*3,st.relF+(u-.66)*4])}
  else{pose=relaxedPose(k,0,game.clock);game.ball.p=toWorld(me,[.35,1,.3])}}
 else if(pv.kind=='dunk'){const u=min(1,(pv.t%(DUNK_T+.6))/DUNK_T),f=dunkFrame(an.dunk,D,u,[.35,1,.3]);pose=f.pose;jump=f.jump*.45;legs=f.legs;game.ball.p=toWorld(me,u<SLAM?f.ball:[.05,max(BR,hoop[1]-(u-SLAM)*9),.45])}
 else if(pv.kind=='layup'){const pack=(myLayups()[0]||an.layup||'finger'),u=min(1,(pv.t%(LAYUP_T+.55))/LAYUP_T),f=layupFrame(D,u,[.28,1.05,.3],1,pack);pose=f.pose;jump=f.jump*.55;legs=f.legs;game.ball.p=toWorld(me,u<(f.release||LAYUP_RELEASE)?f.ball:[.08,max(BR,hoop[1]-(u-(f.release||LAYUP_RELEASE))*7),.4])}
 else if(pv.kind=='crawl'){const W=window.clipFrame(CRAWL,D,(pv.t/.8)%1);pose=W.pose;legs=W.legs;game.ball.p=[.9,BR,1.4]}
 else if(pv.kind=='celebrate'){const t=pv.t%(CELEBRATE_T+.4),kind=an.celebration=='auto'?'goggles':an.celebration,c=celebratePose(kind,D,min(t,CELEBRATE_T),relaxedPose(k,0,game.clock));pose=c[0];yawAdd=c[1];game.ball.p=[.9,BR,1.4]}
 else{const p=idlePose(k,game.clock);pose=p;game.ball.p=toWorld(me,p.ballLocal);game.ball.spin=mmul(axisAngle(UP,11*dt),game.ball.spin)}
 pose=me.blender.apply(key,pose,dt);stepFeet(me.feet,me,D,dt,events,air);if(legs)placeLegs(me,D,legs,jump);
 me.J=solveSkeleton(D,toRigPose(me,pose,jump,yawAdd,me.feet));me.cap=null}
function solidBodies(){if(!hasDefender())return;const flipping=window.flipping?.();if(!flipping&&(rival.rag||rival.ankle||(game.drive&&game.drive.hit&&game.drive.u<1)))return;const x=rival.x-me.x,z=rival.z-me.z,g=hypot(x,z),gap=flipping?.92:.78;
 if(g>=gap)return;const n=g>.001?[x/g,z/g]:[0,-1],push=gap-(g||0);
 // the fall-back keeps its own path; only the other body is moved off it
 if(flipping){rival.x+=n[0]*push;rival.z+=n[1]*push}
 else{me.x-=n[0]*push*.45;me.z-=n[1]*push*.45;rival.x+=n[0]*push*.55;rival.z+=n[1]*push*.55}
 me.x=clamp(me.x,-7.2,7.2);me.z=clamp(me.z,-5.4,5.4);rival.x=clamp(rival.x,-7.2,7.2);rival.z=clamp(rival.z,-5.4,5.4)}
function update(dt){
 game.clock+=dt;stepRim(dt);
 if(game.mode=='menu')updateMenu(dt);
 else{updatePlayer(dt);if(hasDefender()){updateRival(dt);solidBodies();if(!game.shot)game.contest=contestAmount()}}
 net.step(dt,game.ball);fx.step(dt)}

window.quickBall=()=>game.mode=='practice'&&!document.body.classList.contains('inpark');

// left-side dunks mirror the whole animation so the near hand finishes
{const base=dunkFrame,flip=v=>v&&[-v[0],v[1],v[2]];
dunkFrame=function(kind,D,u,from,...rest){const left=game.drive&&game.drive.side<0;
 const f=base(kind,D,u,left?flip(from):from,...rest);if(!left||!f.pose.h)return f;
 if(typeof dunkYaw=='number')dunkYaw=-dunkYaw;
 const h=f.pose.h.map(a=>a&&{...a,w:flip(a.w),f:flip(a.f),n:flip(a.n),pole:flip(a.pole)}).reverse(),b=f.pose.b.slice();b[4]*=-1;b[5]*=-1;
 return{...f,ball:flip(f.ball),pose:{...f.pose,b,h}}}}

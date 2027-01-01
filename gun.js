'use strict';
// Glock mode: FBX animations retargeted onto the game's 15 bones, real gun mesh, sound, blood.
(()=>{
const A=GUNDATA,NAMES='Hips Spine2 Head RightArm RightForeArm RightHand LeftArm LeftForeArm LeftHand RightUpLeg RightLeg RightFoot LeftUpLeg LeftLeg LeftFoot'.split(' ');
const G={on:false,t:0,shotT:9,dead:false,deadT:0,hits:0,head:0,twitch:0,holes:[],parts:[],stains:[],swapped:false,target:null,cam:null,pose:null};
window.GUN=G;
const qm=([x,y,z,w])=>[[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]];
const rnd=a=>(random()-.5)*a,ease=v=>smooth(clamp(v,0,1));
function frame(an,t){const n=an.f.length-1,u=clamp(t/an.dur,0,1)*n,i=min(n-1,u|0),f=u-i,a=an.f[i],b=an.f[i+1];
 return{h:mix3(a.h,b.h,f),q:a.q.map((q,k)=>{const r=b.q[k],s=q.reduce((p,v,j)=>p+v*r[j],0)<0?-1:1,m=q.map((v,j)=>v+(r[j]*s-v)*f),l=Math.hypot(...m);return qm(m.map(v=>v/l))})}}
// FK with the game's bone lengths and the file's joint rotations. opt: legs (keep walking legs), arms (gesture targets)
function retarget(actor,an,t,opt={}){
 const D=actor.character.dims,{limbs}=D.parts||(D.parts=bodyParts(D)),F=frame(an,t),R=an.rest,Y=basis(actor.yaw),out=new Float32Array(240),J={bones:out,arms:[],legs:[],hands:[]};
 const set=(i,M,cur,bind)=>{const d=sub(cur,rot(M,bind));out.set([...M[0],0,...M[1],0,...M[2],0,...d,1],i*16)};
 const sc=D.pelvis/R.Hips[1],P=D.pelvis,pb=[0,P,0],wb=[0,P+D.waist,0],hb=[0,D.top+.06,0];
 const del=k=>mmul(Y,F.q[k]),Rp=del(0),Rc=del(1),Rh=del(2);
 const LB=opt.legs&&opt.legs.bones,at_=(i,b)=>{const{R,t}=boneAt(LB,i);return add(rot(R,b),t)};
 const pelvis=LB?at_(0,pb):add([actor.x,0,actor.z],rot(Y,[(F.h[0]-R.Hips[0])*sc,F.h[1]*sc,(F.h[2]-R.Hips[2])*sc]));
 const waist=add(pelvis,rot(Rp,sub(wb,pb))),on=b=>add(waist,rot(Rc,sub(b,wb))),neck=on(hb);
 set(0,Rp,pelvis,pb);set(1,Rc,waist,wb);set(2,Rh,neck,hb);
 J.pelvis=pelvis;J.neck=neck;J.head=add(neck,rot(Rh,[0,D.head-D.top-.06,0]));J.chest=on([0,D.top-.12,0]);
 [1,-1].forEach((s,i)=>{const L=limbs[s],side=L.sh[0]>0?'Left':'Right',b=NAMES.indexOf(side+'Arm'),a=s>0?3:6,sh=on(L.sh);
  const td=norm(sub(R[side+'Hand'],R[side+'Arm'])),fb=L.dir,nb=norm(sub([s,0,0],mul(fb,fb[0]*s))),T=transpose([fb,nb,cross(fb,nb)]),B=mmul([td,[0,-1,0],cross(td,[0,-1,0])],T);
  let Ru=mmul(del(b),B),Rf=mmul(del(b+1),B),Rw=mmul(del(b+2),B),el=add(sh,rot(Ru,sub(L.el,L.sh))),wr=add(el,rot(Rf,sub(L.wr,L.el)));
  const g=opt.arms&&opt.arms[side];
  if(g){[el,wr]=ik(sh,g.wrist,D.upper,D.fore,rot(Y,[side=='Left'?.8:-.8,-.6,-.2]));const base=mmul(Y,B),d0=rot(Y,td);
   Ru=mmul(align(d0,norm(sub(el,sh))),base);Rf=mmul(align(d0,norm(sub(wr,el))),base);const f=norm(g.finger),n=norm(sub(g.palm,mul(f,dot(f,g.palm))));Rw=mmul([f,n,cross(f,n)],T)}
  set(a,Ru,sh,L.sh);set(a+1,Rf,el,L.el);set(a+2,Rw,wr,L.wr);J.arms[i]=[sh,el,wr];J.hands[i]=add(wr,rot(Rw,fb),.08);
  if(side=='Right')J.grip={wr,f:norm(rot(Rw,fb)),n:norm(rot(Rw,nb))}});
 [1,-1].forEach((s,i)=>{const L=limbs[s],side=L.hip[0]>0?'Left':'Right',b=NAMES.indexOf(side+'UpLeg'),l=s>0?9:12;
  if(LB){out.set(LB.subarray(l*16,(l+3)*16),l*16);J.legs[i]=[at_(l,L.hip),at_(l+1,L.kn),at_(l+2,L.an)];return}
  const Rt=mmul(del(b),align(norm(sub(L.kn,L.hip)),norm(sub(R[side+'Leg'],R[side+'UpLeg'])))),Rs=mmul(del(b+1),align(norm(sub(L.an,L.kn)),norm(sub(R[side+'Foot'],R[side+'Leg'])))),hip=add(pelvis,rot(Rp,sub(L.hip,pb))),kn=add(hip,rot(Rt,sub(L.kn,L.hip))),an_=add(kn,rot(Rs,sub(L.an,L.kn)));
  set(l,Rt,hip,L.hip);set(l+1,Rs,kn,L.kn);set(l+2,del(b+2),an_,L.an);J.legs[i]=[hip,kn,an_]});
 return J}
// ---------- sound: slices of the uploaded file (clip in, cock back, one shot)
let ac,buf;const SND={mag:[.62,1.55],rack:[3.22,.5],shot:[4.59,.27]};
async function loadSound(){if(ac)return ac.resume();ac=new AudioContext();try{buf=await ac.decodeAudioData(await(await fetch('gun.mp3')).arrayBuffer())}catch(e){console.warn('gun.mp3 failed',e)}}
function play(k){if(!buf)return;const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start(0,...SND[k])}
// ---------- holding pose
const READY=2.2;
function holdPose(me_,legs){
 const t=G.t,k=me_.character.dims.k,opt={legs};let J=retarget(me_,A.shoot,G.shotT<A.shoot.dur?G.shotT:0,opt);
 if(t<READY){const Y=basis(me_.yaw),c=J.chest,at=v=>add(c,rot(Y,v.map(x=>x*k))),fw=rot(Y,[0,.1,1]),gun=at([-.08,-.12,.34]),seat=ease((t-.25)/1.1),
   rack=t>1.6?sin(PI*clamp((t-1.6)/.5,0,1)):0;
  const left=t<1.55?mix3(at([.24,-.55,.05]),add(gun,[0,-.14*k,0]),seat):mix3(add(gun,[0,-.14*k,0]),add(add(gun,norm(fw),(-.02-.06*rack)*k),[0,.07*k,0]),ease((t-1.55)/.2));
  J=retarget(me_,A.shoot,0,{legs,arms:{Right:{wrist:add(gun,norm(fw),-.07*k),finger:fw,palm:rot(Y,[1,0,0])},Left:{wrist:left,finger:rot(Y,[-.7,.3,.5]),palm:[0,t<1.55?1:-1,0]}}});G.rack=rack}
 else G.rack=G.shotT<.09?1:0;
 return J}
function gunFrame(J,k){const{wr,f,n}=J.grip,up=norm(cross(f,n)),side=cross(up,f),o=add(add(wr,f,.07*k),n,.025*k);return{o,f,up,side,k,muzzle:add(add(o,f,.14*k),up,.045*k)}}
// ---------- rendering
const lit=prog(`layout(location=0)in vec3 a;uniform mat4 VP;uniform vec3 O,X,Y,Z;out vec3 p;void main(){p=O+X*a.x+Y*a.y+Z*a.z;gl_Position=VP*vec4(p,1);}`,
 `in vec3 p;uniform vec3 col,eye;uniform float shine;out vec4 o;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p))),v=normalize(eye-p),l=normalize(vec3(.4,1.,.5));o=vec4(col*(.45+.75*max(dot(n,l),0.))+shine*pow(max(dot(n,normalize(l+v)),0.),30.),1);}`);
const LOOK={frame:[[.07,.07,.075],.12],slide:[[.11,.115,.125],.55],steel:[[.3,.31,.33],.8],trigger:[[.05,.05,.05],.2],mag:[[.09,.09,.1],.3],brass:[[.78,.58,.22],.9]},mesh_={};
function drawGun(cam){const g=gunFrame(me.J,me.character.dims.k),s=.001*g.k;
 for(const[name,v]of Object.entries(A.gun)){let m=mesh_[name];if(!m){m=mesh_[name]={vao:gl.createVertexArray(),n:v.length/3};gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}
  let o=g.o;if(name=='slide')o=add(o,g.f,-.028*g.k*G.rack);
  if((name=='mag'||name=='brass')&&G.t<1.4){const p=ease((G.t-.25)/1.1);o=p<.75?add(add(me.J.hands[me.J.arms[0][2]===me.J.grip.wr?1:0],g.up,.04),g.f,0):add(o,g.up,-.14*g.k*(1-p)*4)}
  lit.use({VP:cam.VP,O:o,X:mul(g.side,s),Y:mul(g.up,s),Z:mul(g.f,s),col:LOOK[name][0],eye:cam.eye,shine:LOOK[name][1]});gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 gl.bindVertexArray(null)}
function disc(list,c,u,v,r,col,al,edge=al,jag=0){for(let i=0;i<12;i++){const P=j=>{const a=j/12*2*PI,q=r*(1+jag*sin(j%12*7.3));return add(add(c,u,cos(a)*q),v,sin(a)*q)};list.push(...c,...col,al,...P(i),...col,edge,...P(i+1),...col,edge)}}
const boneAt=(b,i)=>{const m=b.subarray(i*16,i*16+16);return{R:[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]],t:[m[12],m[13],m[14]]}};
function drawFx(cam){const solid=[],glow=[],B=G.target&&G.target.J;
 for(const s of G.stains)disc(solid,s.p,[1,0,0],[0,0,1],s.r,[.28,0,.01],.85,.6,.35);
 if(B&&(G.on||G.dead||G.hits))for(const h of G.holes){if(h.bone==2&&G.head>=4)continue;const{R,t}=boneAt(B.bones,h.bone),p=add(rot(R,h.p),t),n=norm(rot(R,h.n)),u=norm(cross(n,[0,1,.01])),v=cross(n,u),r=h.r;
  disc(solid,p,u,v,r*2.4,[.35,0,.01],.9,0,.45);disc(solid,add(p,n,.003),u,v,r*1.25,[.5,.04,.03],1,1,.25);disc(solid,add(p,n,.006),u,v,r*.75,[.06,0,0],1,1,.15);
  disc(solid,add(p,[0,-r*2.5,0]),u,mul(v,2.6),r*.45,[.38,0,.01],.85,.5)}
 if(B&&G.head){const s=G.head>=4?1:G.head*.2;disc(solid,add(B.neck,[0,.02,0]),[1,0,0],[0,0,1],.065*s+.02,[.4,0,.02],1,1,.4)}
 for(const p of G.parts){const a=1-p.t/p.life,L=p.glow?glow:solid;disc(L,p.p,cam.R,cam.U,p.r+p.grow*p.t,p.col,a*p.al,p.soft?0:a*p.al,p.jag||0)}
 drawStrips(cam,solid,gl.TRIANGLES,false);drawStrips(cam,glow,gl.TRIANGLES,true)}
const part=(p,v,col,r,life,o={})=>G.parts.push({p:[...p],v,col,r,life,t:0,al:1,grow:0,g:6,...o});
// ---------- shooting
function shoot(x,y){const T=G.target;if(!G.on||G.t<READY||G.shotT<.22||!G.cam)return;
 let hit=null;const cam=G.cam;
 if(T&&T.J&&!(G.dead&&G.deadT>A.die.dur)){const J=T.J,k=T.character.dims.k,caps=[[J.head,J.head,.13,2],[J.chest,J.pelvis,.17,1],...J.arms.flatMap((a,i)=>[[a[0],a[1],.065,i?6:3],[a[1],a[2],.05,i?7:4]]),...J.legs.flatMap((l,i)=>[[l[0],l[1],.095,i?12:9],[l[1],l[2],.065,i?13:10]])];
  if(x==null){const s=cam.project(J.chest);if(s)[x,y]=[s[0]+rnd(14),s[1]+rnd(30)]}
  let best=1e9;for(const[a,b,r,bone]of caps){if(bone==2&&G.head>=4)continue;for(let i=0;i<=6;i++){const p=mix3(a,b,i/6),s=cam.project(p),e=cam.project(add(p,cam.R,r*k));if(!s||!e)continue;const d=hypot(s[0]-x,s[1]-y),depth=len(sub(p,cam.eye));if(d<max(8,hypot(e[0]-s[0],e[1]-s[1]))&&depth<best){best=depth;hit={p,bone,r:r*k}}}}}
 const aim=hit?hit.p:T&&T.J?T.J.chest:add([me.x,1.3,me.z],rot(basis(me.yaw),[0,0,5]));
 me.yaw=Math.atan2(aim[0]-me.x,aim[2]-me.z);G.shotT=0;play('shot');me.J=holdPose(me);
 const g=gunFrame(me.J,me.character.dims.k),m=g.muzzle,F=g.f;
 for(let i=0;i<7;i++)part(add(m,F,i*.022),[0,0,0],i<3?[1,.95,.7]:[1,.5,.08],.05-i*.005,.07,{glow:1,jag:.6,g:0});
 for(let i=0;i<9;i++)part(m,add(mul(F,.3+random()*.7),[rnd(.3),.25+random()*.2,rnd(.3)]),[.6,.6,.62],.02,1+random(),{al:.25,soft:1,grow:.11,g:-.1});
 part(add(g.o,g.up,.05),add(mul(g.side,-1.6),[0,1.6,0]),[.85,.65,.25],.009,.9);
 if(!hit)return;
 const n=norm(sub([me.x,hit.p[1],me.z],hit.p)),surf=add(hit.p,n,hit.r*.95),{R,t}=boneAt(T.J.bones,hit.bone),Ri=transpose(R);
 G.holes.push({bone:hit.bone,p:rot(Ri,sub(surf,t)),n:rot(Ri,n),r:.017+random()*.006});
 for(let i=0;i<40;i++){const back=i<26?-1:.6;part(surf,add(mul(n,back*(.5+random()*2.2)),[rnd(1.4),random()*1.6,rnd(1.4)]),[.5,0,.01],.006+random()*.016,.35+random()*.6,{stain:i%9==0})}
 if(hit.bone==2){G.head++;for(let i=0;i<9;i++)part(surf,[rnd(3),1+random()*2.5,rnd(3)],random()<.5?[.45,.02,.03]:[.72,.45,.38],.022+random()*.028,2.5,{jag:.5,chunk:1,stain:1})}
 G.twitch=.4;G.hits++;
 if(!G.dead&&(G.hits>=4||G.head>=4)){G.dead=true;G.deadT=0;const p=T.J.pelvis;for(let i=0;i<5;i++)G.stains.push({p:[p[0]+rnd(.9),.012+i*.0004,p[2]+rnd(.9)],r:.08+random()*.2});G.stains=G.stains.slice(-60);flash('DOWN! Back in 60s','#f55')}}
// ---------- target pose: twitch, fall, head pieces
function posed(T,dt){
 if(G.dead)T.J=retarget(T,A.die,G.deadT);else if(!hasDefender())T.J=retarget(T,A.shoot,0,{arms:{Left:{wrist:[T.x+.25*cos(T.yaw),.9,T.z-.25*sin(T.yaw)],finger:[0,-1,0],palm:[-cos(T.yaw),0,sin(T.yaw)]},Right:{wrist:[T.x-.25*cos(T.yaw),.9,T.z+.25*sin(T.yaw)],finger:[0,-1,0],palm:[cos(T.yaw),0,-sin(T.yaw)]}}});
 const J=T.J;if(!J)return;const b=new Float32Array(J.bones);J.bones=b;
 if(G.twitch>0&&!G.dead){const a=sin(G.twitch*55)*G.twitch*.5,M=mmul(axisAngle([1,0,0],a),axisAngle([0,1,0],a*.7)),c=J.pelvis;
  for(let i=1;i<9;i++){const{R,t}=boneAt(b,i),R2=mmul(M,R),t2=add(c,rot(M,sub(t,c)));b.set([...R2[0],0,...R2[1],0,...R2[2],0,...t2,1],i*16)}}
 if(G.head){const s=[1,.82,.62,.4,.001][min(4,G.head)],{R,t}=boneAt(b,2),hb=[0,T.character.dims.top+.06,0],neck=add(rot(R,hb),t),R2=R.map(c=>mul(c,s));b.set([...R2[0],0,...R2[1],0,...R2[2],0,...sub(neck,rot(R2,hb)),1],32)}}
function revive(){Object.assign(G,{dead:false,deadT:0,hits:0,head:0,twitch:0,holes:[]});flash('Opponent is back','#7f7')}
// ---------- equip / holster
const button=(text,css,fn)=>{const b=document.createElement('button');b.innerHTML=text;b.style.cssText='position:fixed;z-index:50;border-radius:50%;border:2px solid #fff8;background:#111c;color:#fff;font:700 13px sans-serif;touch-action:none;display:none;'+css;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();fn()};document.body.append(b);return b};
const toggle=button('<svg width="30" height="30" viewBox="0 0 24 24" fill="#fff"><path d="M2 6h20v5h-7l-1 2h-2l1 5-5 1-2-8H3z"/></svg>','right:12px;top:42%;width:54px;height:54px',async()=>{
 if(G.on){G.on=false;toggle.style.background='#111c';game.ball=createBall();game.handler.reset(1);game.phase='dribble';game.shot=game.drive=null;if(G.swapped&&!G.dead&&!G.hits)swapRoles();G.swapped=false;return}
 await loadSound();if(typeof cpu!='undefined'&&cpu){swapRoles();G.swapped=true}
 G.on=true;G.t=0;G.shotT=9;toggle.style.background='#b22c';input.shoot=input.dunk=false;play('mag');
 G.target=rival;if(!hasDefender()&&!G.dead){const p=add([me.x,0,me.z],rot(basis(me.yaw),[0,0,3.2]));rival.x=p[0];rival.z=p[2];rival.yaw=me.yaw+PI;G.holes=[];G.hits=G.head=0}});
const fire=button('FIRE','right:12px;top:calc(42% + 66px);width:64px;height:64px;background:#a11d',()=>shoot());
let down=null;addEventListener('pointerdown',e=>{if(e.target===canvas)down=[e.clientX,e.clientY]},true);
addEventListener('pointerup',e=>{if(down&&G.on&&e.target===canvas&&hypot(e.clientX-down[0],e.clientY-down[1])<10)shoot(e.clientX,e.clientY);down=null},true);
// ---------- hooks
const oldUpdate=update,oldEnd=endPossession,oldDraw=fx.draw,oldStart=startMode,oldMenu=enterMenu;
const off=()=>{G.on=false;G.swapped=false;G.target=null;toggle.style.background='#111c';if(G.dead||G.hits)revive()};
startMode=m=>{off();oldStart(m)};enterMenu=()=>{off();G.stains=[];oldMenu()};
endPossession=(...a)=>{if(!G.dead)return oldEnd(...a);game.phase='dribble';game.shot=game.drive=null;game.ball=createBall();game.handler.reset(1)};
update=dt=>{
 const live=game.mode!='menu';toggle.style.display=live?'block':'none';fire.style.display=live&&G.on?'block':'none';
 $('pad').style.visibility=G.on?'hidden':'';
 if(!live)return oldUpdate(dt);
 G.t+=dt;G.shotT+=dt;G.twitch=max(0,G.twitch-dt);if(G.dead&&(G.deadT+=dt)>60)revive();
 const T=G.target,walk=game.mode=='mypark';
 if(G.on&&!walk){ // match frozen: no CPU, ball or shot clock
  input.shoot=input.dunk=false;input.queue=null;game.clock+=dt;
  const back=norm([me.x,0,me.z-hoop[2]]),mv=add(mul(back,input.y),[back[2]*input.x,0,-back[0]*input.x]),sp=min(1,hypot(input.x,input.y))*2.4;
  me.vx=mv[0]*sp;me.vz=mv[2]*sp;me.x+=me.vx*dt;me.z+=me.vz*dt;if(sp>.2)me.yaw=Math.atan2(mv[0],mv[2]);else if(T)me.yaw=Math.atan2(T.x-me.x,T.z-me.z);
  fx.step(dt)}
 else{const c=typeof clock!='undefined'?clock:null;if(G.dead)game.freeze=1;oldUpdate(dt);if(c!=null&&G.dead)clock=c}
 if(G.on){let legs=null;if(hypot(me.vx,me.vz)>.25){legs=!walk&&window.parkPose?{bones:window.parkPose(me,dt)}:me.J}
  input.shoot=false;me.J=holdPose(me,legs);game.ball.p=[0,-60,0]}
 if(T&&(G.on||G.dead||G.hits))posed(T,dt);
 for(const p of G.parts){p.t+=dt;p.v[1]-=p.g*dt;p.p=add(p.p,p.v,dt);if(p.p[1]<.015&&p.g>0){p.p[1]=.015;p.v=[0,0,0];if(p.stain){p.stain=0;G.stains.push({p:[p.p[0],.012+random()*.004,p.p[2]],r:p.chunk?.06:.035});G.stains=G.stains.slice(-60)}}}
 G.parts=G.parts.filter(p=>p.t<p.life)};
fx.draw=function(cam){G.cam=cam;oldDraw.call(fx,cam);if(game.mode=='menu')return;
 if(!hasDefender()&&G.target&&G.target.J&&(G.on||G.dead||G.hits))G.target.character.draw(cam,G.target.J.bones);
 if(G.on&&me.J&&me.J.grip)drawGun(cam);drawFx(cam)};
})();

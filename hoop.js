'use strict';
// Hoop physics: fixed 1/120 s step with 6 sweeps, SDF torus rim on a damped hinge, Verlet net.
const TUNE={
 rimW:26,rimZ:.11,      // main flex: natural frequency (rad/s), damping ratio
 buzzW:95,buzzZ:.06,    // high-frequency snap-back
 boardW:70,boardZ:.08,  // support bracket
 eSoft:.45,eHard:.72,   // rim restitution: steep arc -> flat shot
 spinSoft:.1,           // restitution removed by full backspin
 lip:.75,rimMu:.45,     // inner-lip damping, spin friction
 glassMin:.72,glassMax:.84,
 netDrag:.985,netShape:.006,netIters:3,
 netStretch:.16,netCord:.1,netGrip:.9,  // loop give, cord give, how hard the ball drags the net
 netWhip:4.2,netFlare:2.2};           // m/s kick to the bottom loop as the ball leaves
// Sound and camera hooks. force is 0..1.
const HoopFX={onSwish(){},onRimHit(force){},onBackboardHit(force){},onNetWhip(force){},shake:0};
const GRAVITY=9.81,FIXED=1/120,SUB=6,HSTEP=FIXED/SUB,TUBE=.022,MAGNUS=.011;
const rimState={pitch:0,roll:0,a:0,va:0,b:0,vb:0,r:0,vr:0,board:0,vboard:0,acc:0};
const HINGE=[hoop[0],hoop[1],hoop[2]-RR];
const rimMatrix=()=>mmul(axisAngle([1,0,0],rimState.pitch),axisAngle([0,0,1],rimState.roll));
const rimPoint=(M,p)=>add(HINGE,rot(M,sub(p,HINGE)));
function hitRim(down,side=0){const s=rimState;s.va+=down;s.vb+=down*.9;s.vr+=side;
 if(down>1.5){s.vboard+=down*.12;HoopFX.shake=max(HoopFX.shake,clamp((down-1.5)/5,0,1))}}
function spring(k,v,w,z){const s=rimState;s[v]+=(-w*w*s[k]-2*z*w*s[v])*FIXED;s[k]+=s[v]*FIXED}
function stepRim(dt){const s=rimState;s.acc=min(s.acc+dt,.1);
 while(s.acc>=FIXED){s.acc-=FIXED;
  spring('a','va',TUNE.rimW,TUNE.rimZ);spring('b','vb',TUNE.buzzW,TUNE.buzzZ);spring('r','vr',TUNE.rimW,TUNE.rimZ);spring('board','vboard',TUNE.boardW,TUNE.boardZ);
  s.pitch=clamp(s.a+s.b*.25,-.2,.2);s.roll=clamp(s.r,-.2,.2);HoopFX.shake*=.95}}
const createBall=()=>({p:[.4,.9,.5],v:[0,0,0],w:[0,0,0],spin:[[1,0,0],[0,1,0],[0,0,1]],locked:false,stage:0,grazed:0,scored:false,age:0,acc:0});
function integrate(p,v,w,dt){const mx=w[1]*v[2]-w[2]*v[1],my=w[2]*v[0]-w[0]*v[2],mz=w[0]*v[1]-w[1]*v[0];
 v[0]+=mx*MAGNUS*dt;v[1]+=(my*MAGNUS-GRAVITY)*dt;v[2]+=mz*MAGNUS*dt;p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt}
// Launch velocity that lands on target after T seconds, using the game's own integrator.
function solveShot(from,target,T,w){let v=[(target[0]-from[0])/T,(target[1]-from[1])/T+GRAVITY*T/2,(target[2]-from[2])/T];const n=max(1,Math.round(T/HSTEP));
 for(let i=0;i<5;i++){const p=[...from],u=[...v];for(let j=0;j<n;j++)integrate(p,u,w,HSTEP);v=add(v,sub(target,p),1/T)}return v}
// Impulse along contact normal n, plus friction from spin. Returns impact speed.
function bounce(b,nx,ny,nz,e,mu){const v=b.v,w=b.w,vn=v[0]*nx+v[1]*ny+v[2]*nz;if(vn>=0)return 0;
 const j=-(1+e)*vn;v[0]+=nx*j;v[1]+=ny*j;v[2]+=nz*j;
 let tx=v[0]-(w[1]*nz-w[2]*ny)*BR,ty=v[1]-(w[2]*nx-w[0]*nz)*BR,tz=v[2]-(w[0]*ny-w[1]*nx)*BR;
 const tn=tx*nx+ty*ny+tz*nz;tx-=nx*tn;ty-=ny*tn;tz-=nz*tn;const s=hypot(tx,ty,tz);
 if(s>1e-4){const k=-min(.4,mu*j/s),dx=tx*k,dy=ty*k,dz=tz*k,q=1.5/BR;v[0]+=dx;v[1]+=dy;v[2]+=dz;
  w[0]-=(ny*dz-nz*dy)*q;w[1]-=(nz*dx-nx*dz)*q;w[2]-=(nx*dy-ny*dx)*q}
 return -vn}
const BOXES=[[[0,3.45,-6.45],[.9,.55,.05]],[[0,1.6,-6.9],[.09,1.6,.09]]];
function hitBoxes(b,events){const p=b.p;for(let k=0;k<2;k++){const c=BOXES[k][0],h=BOXES[k][1];
  const qx=clamp(p[0],c[0]-h[0],c[0]+h[0]),qy=clamp(p[1],c[1]-h[1],c[1]+h[1]),qz=clamp(p[2],c[2]-h[2],c[2]+h[2]),dx=p[0]-qx,dy=p[1]-qy,dz=p[2]-qz,l=hypot(dx,dy,dz);
  if(l>=BR||l<1e-6)continue;const nx=dx/l,ny=dy/l,nz=dz/l;p[0]=qx+nx*BR;p[1]=qy+ny*BR;p[2]=qz+nz*BR;
  b.grazed++;const e=k?.6:TUNE.glassMax-(TUNE.glassMax-TUNE.glassMin)*clamp(abs(b.v[2])/9,0,1),v=bounce(b,nx,ny,nz,e,k?.35:.18);
  if(v>.6){events.push({type:'board',v});HoopFX.onBackboardHit(clamp(v/8,0,1));if(!k)hitRim(v*.18);rimState.vboard+=v*.15}}}
// Exact signed distance to the tilted torus (small-angle hinge frame).
function hitTorus(b,events){const p=b.p,x=p[0]-hoop[0],z=p[2]-hoop[2],dz=p[2]-HINGE[2];
 const y=p[1]-hoop[1]+rimState.pitch*dz-rimState.roll*x;if(abs(y)>BR+TUBE)return;
 const r=hypot(x,z)||1e-6,out=r-RR,d=hypot(out,y),reach=BR+TUBE;if(d>=reach||d<1e-6)return;
 const nx=x/r*out/d,ny=y/d,nz=z/r*out/d,push=reach-d;p[0]+=nx*push;p[1]+=ny*push;p[2]+=nz*push;
 const speed=hypot(b.v[0],b.v[1],b.v[2])||1,arc=clamp(-b.v[1]/speed,0,1);
 const back=clamp((b.w[2]*b.v[0]-b.w[0]*b.v[2])/(-14*(hypot(b.v[0],b.v[2])||1)),0,1);
 let e=mix(TUNE.eHard,TUNE.eSoft,arc)-TUNE.spinSoft*back;if(out<0)e*=TUNE.lip;
 const v=bounce(b,nx,ny,nz,e,TUNE.rimMu);if(v<=.35)return;
 const at=[hoop[0]+x/r*RR,hoop[1],hoop[2]+z/r*RR];b.grazed++;b.hit=at;
 if(b.lucky){b.lucky=false;b.locked=true;b.v=solveShot(b.p,hoop,.32+random()*.25,b.w)} // counted shot: hop off the iron and drop
 hitRim(clamp(v*ny*dz*2.2,-2,6),-v*ny*x*3);events.push({type:'rim',v,at});HoopFX.onRimHit(clamp(v/8,0,1));
 if(v>.6)net.splash(min(v,6),at)}
function substep(b,events){const p=b.p,v=b.v,y0=p[1];integrate(p,v,b.w,HSTEP);
 if(!b.locked){hitBoxes(b,events);hitTorus(b,events)}
 if(p[1]<BR){p[1]=BR;const s=bounce(b,0,1,0,.76,.35);if(s>.5)events.push({type:'floor',v:s})}
 // keep a counted shot inside the ring without flattening its angle of entry
 if(b.locked&&b.stage==1){const d=hypot(p[0]-hoop[0],p[2]-hoop[2]);if(d>.11){const k=min(1,(d-.11)/d*14*HSTEP);p[0]+=(hoop[0]-p[0])*k;p[2]+=(hoop[2]-p[2])*k;v[0]*=1-6*HSTEP;v[2]*=1-6*HSTEP}
  const e=hypot(p[0]-hoop[0],p[2]-hoop[2]);if(e>.17){p[0]=hoop[0]+(p[0]-hoop[0])*.17/e;p[2]=hoop[2]+(p[2]-hoop[2])*.17/e;v[0]*=.5;v[2]*=.5}} // once in, it can't slide out the side of the net
 const r=hypot(p[0]-hoop[0],p[2]-hoop[2]);
 if(y0>=hoop[1]&&p[1]<hoop[1]&&r<RR-.03&&v[1]<0){if(b.dud){p[1]=y0;v[1]=abs(v[1])*.45;v[0]+=p[0]<hoop[0]?-1.3:1.3}else{b.stage=1;b.locked=true;events.push({type:'enter'})}} // down through the ring = bucket
 if(b.stage==1&&p[1]>hoop[1]+.1)b.stage=0; // rattled back out
 if(b.stage==1&&y0>=hoop[1]-.36&&p[1]<hoop[1]-.36&&r<RR){b.stage=2;b.scored=true;b.locked=false;const clean=!b.grazed;
  events.push({type:'score',clean,v:[...v]});if(clean)HoopFX.onSwish();net.whip(v,clean,clean?null:b.hit,p)}
 if(b.stage==1&&p[1]<hoop[1]&&r<RR){const k=b.grazed?7:2.2;v[0]*=1-(k+1)*HSTEP;v[2]*=1-(k+1)*HSTEP;v[1]*=1-k*HSTEP}}
function stepBall(b,dt,events){b.age+=dt;b.acc=min((b.acc||0)+dt,.1);
 while(b.acc>=FIXED){b.acc-=FIXED;for(let i=0;i<SUB;i++)substep(b,events);
  b.w[0]*=1-.15*FIXED;b.w[1]*=1-.15*FIXED;b.w[2]*=1-.15*FIXED}
 const s=len(b.w);if(s>.01)b.spin=mmul(axisAngle(b.w,s*dt),b.spin)}
// ---------- Net: 12 around x 5 rings, all state preallocated
function createNet(){
 const N=12,R=5,pos=new Float32Array(N*R*3),old=new Float32Array(N*R*3),home=new Float32Array(N*R*3),links=[],lines=[],pts=[];
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const k=j*N+i,a=(i+(j%2)*.5)/N*2*PI,f=j/(R-1),r=RR*(1-.62*f); // bottom loop is narrower than the ball, so it has to stretch
  home.set([cos(a)*r,-.44*f,sin(a)*r],k*3);pos.set([hoop[0]+home[k*3],hoop[1]+home[k*3+1],hoop[2]+home[k*3+2]],k*3);pts.push({p:pos.subarray(k*3,k*3+3)})}
 old.set(pos);
 const link=(a,b,draw)=>{links.push([a,b,hypot(pos[a*3]-pos[b*3],pos[a*3+1]-pos[b*3+1],pos[a*3+2]-pos[b*3+2])]);if(draw)lines.push([a,b])};
 const cord=()=>links[links.length-1].push(1);
 for(let j=0;j<R;j++)for(let i=0;i<N;i++){const k=j*N+i;if(j<R-1){link(k,k+N,true);cord();link(k,(j+1)*N+(i+(j%2?1:N-1))%N,true);cord()}if(j)link(k,j*N+(i+1)%N,j==R-1)}
 let acc=0,wait=0,pend=null;
 // add velocity (m/s) to particle k
 const kick=(k,x,y,z)=>{old[k*3]-=x*FIXED;old[k*3+1]-=y*FIXED;old[k*3+2]-=z*FIXED};
 // push cords outside the ball and let friction drag them along with it
 function collide(ball,grip){const c=ball.p,v=ball.v,m=BR+.018;for(let k=N*3;k<N*R*3;k+=3){const dx=pos[k]-c[0],dy=pos[k+1]-c[1],dz=pos[k+2]-c[2],d2=dx*dx+dy*dy+dz*dz;
   if(d2<m*m&&d2>1e-8){const q=m/Math.sqrt(d2);pos[k]=c[0]+dx*q;pos[k+1]=c[1]+dy*q;pos[k+2]=c[2]+dz*q;
    if(grip)for(let a=0;a<3;a++)old[k+a]+=(pos[k+a]-old[k+a]-v[a]*FIXED)*grip}}}
 function flick(w){for(let k=N*2;k<N*R;k++){const s=(k/N|0)/(R-1),x=pos[k*3]-hoop[0],z=pos[k*3+2]-hoop[2],r=hypot(x,z)||1,out=(w.clean?TUNE.netFlare:.8)*s*w.power;
   const snag=w.hit&&(x*(w.hit[0]-hoop[0])+z*(w.hit[2]-hoop[2]))/(r*RR)>.3?.35:1;
   const side=max(.15,1+1.3*(x*w.sx+z*w.sz)/r);
   kick(k,(x/r*out*.6+w.sx*1.1*s)*side+w.vx*.35*s,TUNE.netWhip*(w.clean?1:.55)*s*s*w.power*snag*side*.75,(z/r*out*.6+w.sz*1.1*s)*side+w.vz*.35*s)}}
 function tick(ball){const s=rimState;
  for(let k=0;k<N*R;k++){const i=k*3,hx=home[i],hy=home[i+1],hz=home[i+2],tx=hoop[0]+hx,tz=hoop[2]+hz,ty=hoop[1]+hy-s.pitch*(tz-HINGE[2])+s.roll*hx;
   if(k<N){pos[i]=old[i]=tx;pos[i+1]=old[i+1]=ty;pos[i+2]=old[i+2]=tz;continue}
   for(let a=0;a<3;a++){const c=pos[i+a],t=a==0?tx:a==1?ty:tz;pos[i+a]=c+(c-old[i+a])*TUNE.netDrag+(t-c)*TUNE.netShape-(a==1?GRAVITY*.4*FIXED*FIXED:0);old[i+a]=c}}
  const held=Math.abs(ball.v[1])>1.5?TUNE.netGrip*.3:0; // no dragging from a ball resting or dribbled
  collide(ball,held);
  for(let it=0;it<TUNE.netIters;it++)for(let n=0;n<links.length;n++){const L=links[n],a=L[0]*3,b=L[1]*3,dx=pos[b]-pos[a],dy=pos[b+1]-pos[a+1],dz=pos[b+2]-pos[a+2],d=hypot(dx,dy,dz)||1;
   if(d<L[2]*.9)continue;const c=(d-L[2])/d*.5*(L[3]?TUNE.netCord:TUNE.netStretch),fa=L[0]<N?0:L[1]<N?2:1,fb=L[1]<N?0:L[0]<N?2:1;
   pos[a]+=dx*c*fa;pos[a+1]+=dy*c*fa;pos[a+2]+=dz*c*fa;pos[b]-=dx*c*fb;pos[b+1]-=dy*c*fb;pos[b+2]-=dz*c*fb}
  collide(ball,0);
  if(pend&&(wait-=FIXED)<=0){flick(pend);pend=null}}
 return{pts,lines,
  splash(v,at){for(let k=N;k<N*R;k++){const dx=pos[k*3]-at[0],dz=pos[k*3+2]-at[2],d=hypot(dx,dz);if(d<.27){const f=v*(1-d/.27)*.6;kick(k,(hoop[0]-pos[k*3])*f*3,-f,(hoop[2]-pos[k*3+2])*f*3)}}},
  // fire the snap a beat later, once the ball has cleared the bottom loop
  whip(v,clean,hit,p){const power=clamp(abs(v[1])/6,.45,1);HoopFX.onNetWhip(power);// side of the net the ball is leaning into: where it is, plus where it is heading
   const sx=p[0]-hoop[0]+v[0]*.025,sz=p[2]-hoop[2]+v[2]*.025,l=hypot(sx,sz),lean=clamp(l/.16,0,1);
   pend={vx:v[0],vz:v[2],power,clean,hit,sx:l?sx/l*lean:0,sz:l?sz/l*lean:0};wait=.05},
  step(dt,ball){acc=min(acc+dt,.1);while(acc>=FIXED){acc-=FIXED;tick(ball)}}}}
const net=createNet();
// A counted jumper. Perfect release: near-centre swish. Other greens: some catch front, back or side iron first.
function makeShot(b,T,perfect,rattle){
 const dx=b.p[0]-hoop[0],dz=b.p[2]-hoop[2],l=hypot(dx,dz)||1,fx=dx/l,fz=dz/l,iron=!perfect&&(rattle||random()<.55);
 let along,side;
 if(iron){const spot=random()*4|0;along=spot==0?.19:spot==1?-.2:0;side=spot==2?.2:spot==3?-.2:0}
 else{const s=perfect?.05:.1;along=(random()-.5)*2*s;side=(random()-.5)*2*s}
 b.v=solveShot(b.p,[hoop[0]+fx*along-fz*side,hoop[1],hoop[2]+fz*along+fx*side],T,b.w);b.locked=!iron;b.lucky=iron}

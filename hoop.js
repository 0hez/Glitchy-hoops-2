'use strict';
// Ball flight, breakaway rim (ring of capsule colliders on a spring hinge) and spring-chain net.
const TUNE={glassMin:.72,glassMax:.84,rimStiffness:26,rimDamping:.11,netDamping:.965,subSteps:6};
const GRAVITY=9.81,SUB=TUNE.subSteps,SEGMENTS=20,TUBE=.018,MAGNUS=.011;
const rimState={pitch:0,vp:0,roll:0,vr:0};
const HINGE=[hoop[0],hoop[1],hoop[2]-RR];
const rimMatrix=()=>mmul(axisAngle([1,0,0],rimState.pitch),axisAngle([0,0,1],rimState.roll));
const rimPoint=(M,p)=>add(HINGE,rot(M,sub(p,HINGE)));
function hitRim(down,side=0){rimState.vp+=down;rimState.vr+=side}
function stepRim(dt){const w=TUNE.rimStiffness,z=TUNE.rimDamping;for(const[a,v]of[['pitch','vp'],['roll','vr']]){rimState[v]+=(-w*w*rimState[a]-2*z*w*rimState[v])*dt;rimState[a]=clamp(rimState[a]+rimState[v]*dt,-.2,.2)}}
const createBall=()=>({p:[.4,.9,.5],v:[0,0,0],w:[0,0,0],spin:[[1,0,0],[0,1,0],[0,0,1]],locked:false,stage:0,grazed:0,scored:false,age:0});
function integrate(p,v,w,dt){const m=cross(w,v);v[0]+=m[0]*MAGNUS*dt;v[1]+=(m[1]*MAGNUS-GRAVITY)*dt;v[2]+=m[2]*MAGNUS*dt;p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt}
// Find the launch velocity that lands on target after T seconds, using the same integrator the game runs.
function solveShot(from,target,T,w){let v=[(target[0]-from[0])/T,(target[1]-from[1])/T+GRAVITY*T/2,(target[2]-from[2])/T];const n=round480(T),h=T/n;
 for(let i=0;i<5;i++){const p=[...from],u=[...v];for(let j=0;j<n;j++)integrate(p,u,w,h);v=add(v,sub(target,p),1/T)}return v}
const round480=T=>max(1,Math.round(T*120*SUB));
function bounce(b,n,e,mu){const vn=dot(b.v,n);if(vn>=0)return 0;b.v=add(b.v,n,-(1+e)*vn);
 const contact=add(b.v,cross(b.w,mul(n,-BR))),vt=sub(contact,mul(n,dot(contact,n))),s=len(vt);
 if(s>1e-4){const dv=mul(vt,-min(.4,mu*(1+e)*-vn/s));b.v=add(b.v,dv);b.w=add(b.w,cross(mul(n,-1),dv),1.5/BR)}return -vn}
function stepBall(b,dt,events){
 const h=dt/SUB;b.age+=dt;
 for(let s=0;s<SUB;s++){const y0=b.p[1];integrate(b.p,b.v,b.w,h);
  if(!b.locked){
   // backboard box and pole
   for(const[c,half]of[[[0,3.45,-6.45],[.9,.55,.05]],[[0,1.6,-6.9],[.09,1.6,.09]]]){const q=[0,1,2].map(i=>clamp(b.p[i],c[i]-half[i],c[i]+half[i])),d=sub(b.p,q),l=len(d);
    if(l<BR&&l>1e-6){const n=mul(d,1/l);b.p=add(q,n,BR);const glass=half[0]>.5,e=glass?TUNE.glassMax-(TUNE.glassMax-TUNE.glassMin)*clamp(-dot(b.v,n)/9,0,1):.6;const v=bounce(b,n,e,glass?.18:.35);if(v>.6){events.push({type:'board',v});if(glass)hitRim(v*.18)}}}
   // rim: closest point on each angled capsule segment
   const M=rimMatrix();let best=null;
   if(abs(b.p[1]-hoop[1])<.4&&hypot(b.p[0]-hoop[0],b.p[2]-hoop[2])<RR+BR+.15)for(let i=0;i<SEGMENTS;i++){
    const P=j=>{const a=j/SEGMENTS*2*PI;return rimPoint(M,[hoop[0]+cos(a)*RR,hoop[1],hoop[2]+sin(a)*RR])},a=P(i),ab=sub(P(i+1),a),t=clamp(dot(sub(b.p,a),ab)/dot(ab,ab),0,1),c=add(a,ab,t),d=sub(b.p,c),l=len(d);
    if(l<BR+TUBE&&(!best||l<best.l))best={l,c,n:mul(d,1/(l||1))}}
   if(best){b.p=add(best.c,best.n,BR+TUBE);const v=bounce(b,best.n,best.c[2]>hoop[2]?.55:.66,.4);if(v>.35){b.grazed++;const J=mul(best.n,-v);hitRim(max(-2,-J[1]*(best.c[2]-HINGE[2])*3.2),J[1]*(best.c[0]-hoop[0])*4);events.push({type:'rim',v,at:best.c});b.hit=best.c;if(v>.6)net.splash(min(v,6),best.c)}}}
  if(b.p[1]<BR){b.p[1]=BR;const v=bounce(b,UP,.76,.35);if(v>.5)events.push({type:'floor',v})}
  if(b.locked&&b.stage==1){b.p[0]+=(hoop[0]-b.p[0])*min(1,30*h);b.p[2]+=(hoop[2]-b.p[2])*min(1,30*h);b.v[0]*=1-20*h;b.v[2]*=1-20*h}
  // two-stage hoop trigger: top rim plane, then net exit plane
  const r=hypot(b.p[0]-hoop[0],b.p[2]-hoop[2]);
  if(y0>=hoop[1]&&b.p[1]<hoop[1]&&r<RR-.03&&b.v[1]<0){b.stage=1;events.push({type:'enter'})}
  if(b.stage==1&&y0>=hoop[1]-.36&&b.p[1]<hoop[1]-.36&&r<RR){b.stage=2;b.scored=true;b.locked=false;events.push({type:'score',clean:!b.grazed,v:[...b.v]});net.whip(b.v,!b.grazed,b.grazed?b.hit:null)}
  // net drag: light on a swish, heavy on a rim-grazer
  if(b.stage==1&&b.p[1]<hoop[1]&&b.p[1]>hoop[1]-.45&&r<RR){const k=b.grazed?7:2.2;b.v[0]*=1-(k+4)*h;b.v[2]*=1-(k+4)*h;b.v[1]*=1-k*h}}
 b.w=mul(b.w,1-.15*dt);const s=len(b.w);if(s>.01)b.spin=mmul(axisAngle(b.w,s*dt),b.spin)}
function createNet(){
 const COLS=14,ROWS=12,pts=[],links=[],lines=[];
 const rest=(i,j,M)=>{const a=(i+(j%2)*.5)/COLS*2*PI,f=j/(ROWS-1),r=RR*(1-.5*f);return rimPoint(M,[hoop[0]+cos(a)*r,hoop[1]-.44*f,hoop[2]+sin(a)*r])};
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){const p=rest(i,j,rimMatrix());pts.push({p,q:[...p]})}
 const at=(i,j)=>j*COLS+(i+COLS)%COLS,link=(a,b,draw)=>{links.push([a,b,len(sub(pts[a].p,pts[b].p))]);if(draw)lines.push([a,b])};
 for(let j=0;j<ROWS;j++)for(let i=0;i<COLS;i++){if(j<ROWS-1){link(at(i,j),at(i,j+1),true);link(at(i,j),at(i+(j%2?1:-1),j+1),true)}if(j)link(at(i,j),at(i+1,j),j==ROWS-1)}
 return{pts,lines,
  splash(v,at){for(let k=COLS;k<pts.length;k++){const n=pts[k],d=hypot(n.p[0]-at[0],n.p[2]-at[2]);if(d<.27){const f=v*(1-d/.27)*.004;n.q=add(n.q,[(hoop[0]-n.p[0])*f*2,-f,(hoop[2]-n.p[2])*f*2])}}},
  whip(v,clean,hit){for(let k=COLS*2;k<pts.length;k++){const n=pts[k],row=k/COLS|0,out=norm([n.p[0]-hoop[0],0,n.p[2]-hoop[2]]),s=row/(ROWS-1),up=clean?min(3.4,abs(v[1])*.55):.6,o=clean?1.1:.25;
    const snag=hit&&dot(out,norm([hit[0]-hoop[0],0,hit[2]-hoop[2]]))>.3?.35:1;
    n.q=add(n.q,[out[0]*o+v[0]*.3,up,out[2]*o+v[2]*.3],-s*s*snag/120)}},
  step(dt,ball){const M=rimMatrix();
   for(let k=0;k<pts.length;k++){const n=pts[k],home=rest(k%COLS,k/COLS|0,M);if(k<COLS){n.p=home;n.q=[...home];continue}
    const vel=mul(sub(n.p,n.q),TUNE.netDamping);n.q=[...n.p];n.p=add(add(n.p,vel),[0,-4,0],dt*dt);n.p=add(n.p,sub(home,n.p),.028-.022*(k/COLS|0)/(ROWS-1));
    const d=sub(n.p,ball.p),l=len(d);if(l<BR+.012&&l>1e-5){const push=add(ball.p,d,(BR+.012)/l),spinV=cross(ball.w,mul(d,BR/l));n.p=push;n.q=add(n.q,add(ball.v,spinV,.6),-dt*.3)}}
   for(let it=0;it<6;it++)for(const[a,b,L]of links){const A=pts[a],B=pts[b],d=sub(B.p,A.p),l=len(d)||1,c=(l-L)/l*.5;if(l<L*.9)continue;
    if(a>=COLS)A.p=add(A.p,d,c);if(b>=COLS)B.p=add(B.p,d,a>=COLS?-c:-2*c)}
   for(let k=COLS;k<pts.length;k++){const n=pts[k],d=sub(n.p,ball.p),l=len(d);if(l<BR+.008&&l>1e-5)n.p=add(ball.p,d,(BR+.008)/l)}}}}
const net=createNet();

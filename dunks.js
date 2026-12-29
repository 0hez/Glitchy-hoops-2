'use strict';
// TEN DUNKS, all off two feet. p: ball path [u,side,height,front]. off: when the guide hand lets go. yaw: body turn (back to 0 at the rim).
const DUNK_T=1.65,SLAM=.62,DG=.42,DA=.6;
for(const k of Object.keys(DUNKS))delete DUNKS[k];
const D10=(name,o)=>({name,lean:-.3,crunch:.34,tilt:0,twist:0,yaw:0,off:0,r:[.45,.4],l:[.3,.2],...o});
Object.assign(DUNKS,{
 sideturn:D10('Side-Turn Tomahawk',{p:[[.42,.3,1.5,.3],[.5,.34,2.15,-.25],[.56,.3,1.95,-.4]],yaw:1.35,twist:.35,r:[.5,.45],l:[.15,.3]}),
 twoone:D10('Two-to-One Turning Tomahawk',{p:[[.42,0,1.6,.4],[.49,.05,2.25,.1],[.55,.36,2.0,-.42]],off:.5,yaw:1.1,twist:.4,lean:-.4}),
 scratch:D10('Aggressive Backscratcher',{p:[[.42,0,1.7,.3],[.48,0,2.2,-.1],[.54,0,1.5,-.5],[.58,0,1.55,-.5]],off:9,lean:-.82,crunch:.5,r:[.6,.66],l:[.6,.66]}),
 onescratch:D10('One-Hand Backscratcher',{p:[[.42,.25,1.6,.3],[.48,.25,2.22,0],[.54,.12,1.45,-.48],[.58,.12,1.5,-.48]],lean:-.72,crunch:.46,r:[.66,.6],l:[.55,.56]}),
 cock:D10('Cock-Back Hammer',{p:[[.42,.3,1.2,.25],[.49,.5,1.9,-.45],[.56,.34,2.3,-.35]],lean:-.34,twist:.55,r:[.5,.2],l:[.2,.35]}),
 windmill:D10('One-Hand Windmill',{p:[[.4,.2,1.1,.35],[.45,.45,.95,-.15],[.5,.55,1.6,-.5],[.54,.45,2.3,-.15],[.58,.2,2.3,.2]],tilt:.2,twist:-.3}),
 spin:D10('360 Tomahawk',{p:[[.42,.2,1.5,.3],[.5,.25,2.1,-.3],[.56,.24,2.0,-.36]],yaw:2*PI,r:[.45,.55],l:[.3,.5]}),
 clutch:D10('Double Clutch',{p:[[.43,0,2.1,.2],[.5,0,1.15,.35],[.54,0,1.2,.3],[.59,.15,2.3,.2]],off:.52,lean:-.12,r:[.55,-.2],l:[.55,-.2]}),
 lean:D10('Leaning Side Tomahawk',{p:[[.43,.4,1.35,.3],[.5,.75,1.9,-.1],[.56,.62,2.15,-.32]],tilt:-.48,twist:.45,yaw:.7,r:[.3,.55],l:[.45,.1]}),
 full:D10('Full-Extension Hammer',{p:[[.43,.2,1.7,.3],[.5,.22,2.36,-.05],[.56,.2,2.28,-.3]],lean:-.55,crunch:.55,r:[.14,.5],l:[.1,.34]})});
DATA.anims.dunk={mix:{name:'Mix'},...Object.fromEntries(Object.entries(DUNKS).map(([k,v])=>[k,{name:v.name}]))};
for(const m of Object.values(DATA.models))if(m.anim)m.anim.dunk='mix';
function myDunks(){try{return JSON.parse(localStorage.getItem('ghh.dunks')||'[]').filter(i=>DUNKS[i])}catch{return[]}}
let dunkYaw=0,dunkPick=0,dunkLast=1;
function dunkFrame(kind,D,u,from,blocked){
 if(!DUNKS[kind]){if(u<dunkLast-.3)dunkPick++;dunkLast=u}
 const mine=myDunks(),all=mine.length?mine.map(i=>DUNKS[i]):Object.values(DUNKS),st=DUNKS[kind]||all[dunkPick%all.length],k=D.k;
 const J=clamp(3.27-(D.top-.055)-D.upper-D.fore,.75,1.35)+.14,s=clamp((u-.34)/(SLAM-.34),0,1);
 const jump=u<SLAM?J*sin(s*PI/2)+.3*sin(s*PI):u<.74?J-.05*sin(PI*(u-SLAM)/.12):u<.9?J*(1-((u-.74)/.16)**2):0;
 const hip=keyed([[0,.08],[.17,.2],[.3,.44],[.37,.02],[.44,0],[.88,0],[.93,.46],[1,.1]],u)*k,lift=jump-hip;
 const lean=keyed([[0,.2],[.17,.3],[.3,.46],[.4,.06],[.52,st.lean],[.57,st.lean],[SLAM,st.crunch],[.72,.12],[.88,.06],[.93,.36],[1,.12]],u);
 const tilt=keyed([[0,0],[.36,0],[.5,st.tilt],[.57,st.tilt],[.66,0],[1,0]],u),twist=keyed([[0,0],[.36,0],[.5,st.twist],[.56,st.twist],[SLAM,-st.twist*.6],[.75,0],[1,0]],u);
 const full=st.yaw>6,yaw=full?st.yaw*smooth((u-.36)/.24):keyed([[0,0],[.34,0],[.47,st.yaw],[.54,st.yaw],[SLAM,0],[1,0]],u);
 dunkYaw=full&&u>=SLAM?0:yaw;
 const wy=D.pelvis+D.waist+lift,turn=v=>{const x=v[0]*cos(tilt)+v[1]*sin(tilt),y=v[1]*cos(tilt)-v[0]*sin(tilt);return[x,y*cos(lean)-v[2]*sin(lean),v[2]*cos(lean)+y*sin(lean)]},carry=p=>{const r=turn([p[0],p[1]-wy,p[2]]);return[r[0],r[1]+wy,r[2]]};
 const Y=y=>y*k+lift,x=st.off?0:.24;
 const path=keyedV([[0,from],[.17,[x,1*k-hip,.36]],[.3,[x,.92*k-hip,.34]],[.37,[x,Y(1.25),.4]],...st.p.map(([t,a,y,z])=>[t,[a,Y(y),z]]),[SLAM,[st.off>1?0:.13,hoop[1]+.15,.42]]],u);
 const held=smooth((u-.36)/.08)*(1-smooth((u-.58)/.04)),ball=mix3(path,carry(path),held);
 const both=st.off?1-smooth((u-st.off)/.05):0;
 const hold=(n,sd)=>{const h=grip(ball,turn(n),sd,turn([0,.8,.6]));h.pole=[-sd,-.2,.7];return h};
 const main=hold(norm(mix3([.8,.3,0],st.off>1?[1,.05,0]:[0,.5,-.8],held)),1);
 const free={w:carry(keyedV([[0,[-.32,1*k,.2]],[.3,[-.34,1.05*k-hip,-.25]],[.42,[-.3,Y(1.9),.35]],[.53,[-.62,Y(1.55),.15]],[SLAM,[-.5,Y(1.05),-.25]],[1,[-.34,.95*k,.08]]],u)),f:norm(turn([-.25,.2,1])),n:[1,0,0],pole:[1,-.6,-.4]};
 const other=both?mixHand(free,hold([-1,.05,0],-1),both):free;
 const sag=rimState.pitch*.4,rimH=sd=>({w:[sd*.21,hoop[1]-.01-sag,.22],f:norm([0,-.2,1]),n:[0,-1,0],pole:[-sd,-.3,.35]}),land=sd=>({w:[sd*.44*k,1.12*k-hip,.26],f:norm([sd*.2,-.4,1]),n:[-sd,0,0],pole:[-sd,-.4,-.5]});
 const w=blocked?0:smooth((u-SLAM+.025)/.05),off=smooth((u-.75)/.11),rest=smooth((u-.93)/.07),end=(h,sd)=>mixHand(mixHand(h,land(sd),off),restHand(sd,k,hip),rest);
 const sw=u>SLAM?sin((u-SLAM)*22)*max(0,1-(u-SLAM)/.22):0,rot=v=>[v[0]*cos(dunkYaw)-v[2]*sin(dunkYaw),v[1],v[0]*sin(dunkYaw)+v[2]*cos(dunkYaw)];
 const legs=[[st.r,1],[st.l,-1]].map(([[h,b],sd])=>rot(keyedV([[0,[sd*.17,0,0]],[.17,[sd*.2,0,sd*.14]],[.34,[sd*.2,0,0]],[.43,[sd*.18,.12,.08*sd]],[.52,[sd*.19,h,-b]],[.57,[sd*.19,h,-b]],[SLAM,[sd*.19,h*.4,.12]],[.74,[sd*.2,.1,.06]],[.9,[sd*.23,0,.05]],[1,[sd*.23,0,.04]]],u))).map(q=>[q[0],q[1],q[2]+sw*.18]);
 return{pose:{b:[hip,0,0,lean-sw*.1,tilt,twist,0,keyed([[0,0],[.34,.1],[.53,-.3],[SLAM,.22],[1,0]],u)],h:[end(mixHand(main,rimH(1),w),1),end(st.off>1?mixHand(other,rimH(-1),w):other,-1)]},ball:rot(ball),jump,legs}}
addEventListener('DOMContentLoaded',()=>{const rig=toRigPose;toRigPose=(A,pose,jump,yawAdd,feet)=>{const a=A===me?dunkYaw:0;if(a)dunkYaw=0;return rig(A,pose,jump,yawAdd+a,feet)}});

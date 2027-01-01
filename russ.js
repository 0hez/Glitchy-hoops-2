'use strict';
// Westbrook one-hand hammer, keyed by eye from the game footage: one-foot takeoff off the left,
// ball cocked high behind the head in the right hand, chest opens right, left arm out, legs fold back,
// slam and hang, then a turning, low landing.
addEventListener('DOMContentLoaded',()=>{
DUNKS.russ={name:'Westbrook Hammer',off:.42};
DATA.anims.dunk.russ={name:DUNKS.russ.name};
// first load: make it your dunk (add others any time in Animations)
try{if(!localStorage.getItem('ghh.russ')){localStorage.setItem('ghh.dunks','["russ"]');localStorage.setItem('ghh.russ','1')}}catch{}
let yawNow=0,mixPick=0,mixLast=1;
const base=dunkFrame;
dunkFrame=(kind,D,u,from,blocked,...rest)=>{
 // 'mix': settle on one dunk here, so this one is never handed to the path-based code (it has no path)
 if(!DUNKS[kind]){if(u<mixLast-.3)mixPick++;mixLast=u;const m=myDunks(),all=m.length?m:Object.keys(DUNKS);kind=all[mixPick%all.length]}
 if(kind!=='russ')return base(kind,D,u,from,blocked,...rest);
 const k=D.k,J=clamp(3.27-(D.top-.055)-D.upper-D.fore,.75,1.35)+.14,s=clamp((u-.34)/(SLAM-.34),0,1);
 const jump=u<SLAM?J*sin(s*PI/2)+.3*sin(s*PI):u<.76?J-.05*sin(PI*(u-SLAM)/.14):u<.9?J*(1-((u-.76)/.14)**2):0;
 const hip=keyed([[0,.1],[.17,.22],[.3,.4],[.37,.05],[.44,0],[.86,0],[.92,.52],[1,.14]],u)*k,lift=jump-hip,Y=y=>y*k+lift;
 const lean=keyed([[0,.36],[.17,.44],[.3,.52],[.37,.24],[.46,-.04],[.55,-.26],[SLAM,.3],[.72,.12],[.86,.55],[.93,.6],[1,.18]],u);
 const tilt=keyed([[0,0],[.36,0],[.48,-.2],[.56,-.22],[SLAM,0],[.84,0],[.92,.16],[1,0]],u);
 const twist=keyed([[0,0],[.34,0],[.5,.45],[.56,.48],[SLAM,-.28],[.74,-.1],[1,0]],u);
 const yaw=keyed([[0,0],[.34,0],[.45,-.42],[.55,-.7],[SLAM,0],[.74,.12],[.87,.75],[.94,.6],[1,0]],u);
 yawNow=yaw;
 const wy=D.pelvis+D.waist+lift,turn=v=>{const x=v[0]*cos(tilt)+v[1]*sin(tilt),y=v[1]*cos(tilt)-v[0]*sin(tilt);return[x,y*cos(lean)-v[2]*sin(lean),v[2]*cos(lean)+y*sin(lean)]},
  carry=p=>{const r=turn([p[0],p[1]-wy,p[2]]);return[r[0],r[1]+wy,r[2]]};
 const ball=keyedV([[0,from],[.17,[.16,1*k-hip,.38]],[.3,[.24,.95*k-hip,.24]],[.37,[.24,Y(1.2),.36]],[.43,[.26,Y(1.72),.24]],[.49,[.4,Y(2.18),-.18]],[.55,[.42,Y(2.26),-.34]],[.59,[.26,Y(2.38),.06]],[SLAM,[.12,hoop[1]+.15,.42]]],u);
 const hold=(n,sd)=>{const h=grip(ball,turn(n),sd,turn([0,.8,.6]));h.pole=[-sd,-.2,.7];return h};
 const main=hold(norm(mix3([.8,.3,0],[0,.4,-.9],smooth((u-.36)/.1))),1);
 const free={w:carry(keyedV([[0,[-.34,1.05*k-hip,.24]],[.37,[-.24,Y(1.35),.4]],[.47,[-.34,Y(1.65),.54]],[SLAM,[-.36,Y(1.55),.52]],[.76,[-.3,Y(1.35),.42]],[.92,[-.2,Y(1.2),.34]],[1,[-.36,.92*k-hip,.1]]],u)),f:norm(turn([-.5,.25,1])),n:[1,-.3,0],pole:[1,-.5,-.3]};
 const guide=1-smooth((u-.38)/.05),other=guide?mixHand(free,hold([-1,.05,0],-1),guide):free;
 const sag=rimState.pitch*.4,rimH={w:[.14,hoop[1]-.01-sag,.34],f:norm([0,-.2,1]),n:[0,-1,0],pole:[-1,-.3,.35]};
 const swing={w:[.5*k,Y(1.7),-.14],f:norm([.2,.6,-.4]),n:[-1,0,0],pole:[-1,-.3,-.4]};
 const w=blocked?0:smooth((u-SLAM+.025)/.05),off=smooth((u-.76)/.07),rest_=smooth((u-.92)/.08);
 const right=mixHand(mixHand(mixHand(main,rimH,w),swing,off),restHand(1,k,hip),rest_),left=mixHand(other,restHand(-1,k,hip),rest_);
 const sw=u>SLAM&&u<.84?sin((u-SLAM)*24)*max(0,1-(u-SLAM)/.22):0;
 const rot=v=>[v[0]*cos(yaw)-v[2]*sin(yaw),v[1],v[0]*sin(yaw)+v[2]*cos(yaw)];
 // [sideways, foot height above the body's ground, forward]
 const R=[[0,[.17,0,0]],[.17,[.17,.16,.32]],[.3,[.18,.05,-.22]],[.37,[.18,.3,.16]],[.45,[.2,.52,.12]],[.52,[.22,.46,-.42]],[.58,[.22,.42,-.52]],[SLAM,[.2,.3,-.2]],[.74,[.2,.14,.14]],[.86,[.3,0,.32]],[.94,[.3,0,.3]],[1,[.24,0,.06]]];
 const L=[[0,[-.17,0,0]],[.17,[-.17,0,-.32]],[.3,[-.17,0,.16]],[.37,[-.17,0,.08]],[.45,[-.18,.2,-.22]],[.52,[-.2,.26,-.42]],[.58,[-.2,.22,-.46]],[SLAM,[-.2,.18,-.04]],[.74,[-.2,.08,.16]],[.86,[-.3,0,-.28]],[.94,[-.3,0,-.26]],[1,[-.24,0,-.05]]];
 const legs=[R,L].map(keys=>rot(keyedV(keys,u))).map(q=>[q[0],q[1],q[2]+sw*.18]);
 const head=keyed([[0,0],[.34,.05],[.52,-.3],[SLAM,.2],[.86,.15],[1,0]],u);
 return{pose:{b:[hip,0,0,lean-sw*.1,tilt,twist,0,head],h:[right,left]},ball:rot(ball),jump,legs}};
const rig=toRigPose;toRigPose=(A,pose,jump,yawAdd,feet)=>{const a=A===me?yawNow:0;if(a)yawNow=0;return rig(A,pose,jump,yawAdd+a,feet)};
});

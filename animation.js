'use strict';
// All poses are authored in actor space [r,u,f]: r = player's right, u = up, f = forward.
// "x" in move tables is measured toward the hand that STARTS with the ball.
const UP=[0,1,0];
// Ball segments: d=seconds, to=ball position at the end, who=1 starting hand / -1 other hand / 0 in flight, n=where the hand sits on the ball
// Wide, low handle: deep knees, ball carried outside the body, free arm spread for balance.
const MOVES={
 cross:{end:-1,segs:[{d:.2,to:[.66,.82,.2],who:1,n:[.85,.5,-.1],ease:'out'},{d:.1,to:[.46,.56,.44],who:1,n:[.8,.6,-.1],ease:'in'},
   {d:.11,to:[0,BR,.56],who:0},{d:.12,to:[-.5,.56,.38],who:0,n:[-.85,.5,0]},{d:.13,to:[-.66,.68,.16],who:-1,n:[-.7,.7,.1],ease:'out'},{d:.16,to:[-.56,.86,.2],who:-1,n:[-.25,1,0],ease:'io'}],
  hip:[[0,.2],[.2,.28],[.4,.42],[.6,.34],[.82,.21]],shift:[[0,0],[.2,.17],[.42,-.02],[.62,-.17],[.82,0]],lean:[[0,.32],[.2,.38],[.42,.54],[.82,.32]],
  roll:[[0,0],[.2,.18],[.42,-.04],[.6,-.18],[.82,0]],turn:[[0,0],[.2,.26],[.42,-.05],[.6,-.26],[.82,0]],
  steps:[{t:.02,foot:1,to:[.56,.12],d:.18},{t:.38,foot:-1,to:[.64,.08],d:.18}],push:{t:.4,side:-2.7,fwd:.4}},
 between:{end:-1,segs:[{d:.2,to:[.62,.76,.06],who:1,n:[.8,.6,.1],ease:'out'},{d:.1,to:[.4,.52,.06],who:1,n:[.85,.5,.1],ease:'in'},
   {d:.11,to:[0,BR,.03],who:0},{d:.13,to:[-.48,.58,-.05],who:0,n:[-.8,.55,-.2]},{d:.14,to:[-.64,.7,.02],who:-1,n:[-.7,.7,0],ease:'out'},{d:.15,to:[-.56,.86,.2],who:-1,n:[-.25,1,0],ease:'io'}],
  hip:[[0,.21],[.22,.4],[.42,.47],[.62,.34],[.83,.21]],shift:[[0,0],[.22,.09],[.52,-.09],[.83,0]],lean:[[0,.32],[.34,.48],[.83,.32]],
  roll:[[0,0],[.22,.1],[.56,-.1],[.83,0]],turn:[[0,0],[.2,.22],[.56,-.22],[.83,0]],
  steps:[{t:0,foot:-1,to:[.34,.5],d:.2},{t:.02,foot:1,to:[.36,-.42],d:.2},{t:.6,foot:-1,to:[.4,.14],d:.2}],push:{t:.5,side:-1.8,fwd:.7}},
 behind:{end:-1,segs:[{d:.2,to:[.64,.84,-.06],who:1,n:[.8,.55,.2],ease:'out'},{d:.12,to:[.48,.74,-.32],who:1,n:[.55,.55,.62],ease:'in'},
   {d:.12,to:[-.02,BR,-.46],who:0},{d:.14,to:[-.54,.68,-.16],who:0,n:[-.6,.65,-.45]},{d:.13,to:[-.66,.74,.08],who:-1,n:[-.8,.6,-.1],ease:'out'},{d:.15,to:[-.56,.86,.2],who:-1,n:[-.25,1,0],ease:'io'}],
  hip:[[0,.2],[.3,.3],[.55,.36],[.86,.21]],shift:[[0,0],[.22,.13],[.62,-.13],[.86,0]],lean:[[0,.3],[.32,.22],[.6,.36],[.86,.32]],
  roll:[[0,0],[.28,.1],[.62,-.13],[.86,0]],turn:[[0,0],[.24,.34],[.62,-.34],[.86,0]],
  steps:[{t:.04,foot:1,to:[.46,.3],d:.2},{t:.44,foot:-1,to:[.58,.1],d:.22}],push:{t:.48,side:-2.2,fwd:1.1}},
 hesi:{end:1,segs:[{d:.22,to:[.62,1.04,.2],who:1,n:[.35,.93,-.1],ease:'out'},{d:.2,to:[.62,1.08,.17],who:1,n:[.3,.95,-.1],ease:'io'},{d:.09,to:[.58,.74,.34],who:1,n:[.3,.9,-.3],ease:'in'},
   {d:.11,to:[.54,BR,.52],who:0},{d:.14,to:[.54,.64,.36],who:0,n:[.3,.93,-.2]},{d:.14,to:[.56,.86,.2],who:1,n:[.25,1,0],ease:'out'}],
  hip:[[0,.2],[.24,.07],[.42,.07],[.62,.42],[.9,.21]],shift:[[0,0],[.3,.08],[.9,0]],lean:[[0,.3],[.28,.12],[.44,.14],[.62,.54],[.9,.32]],
  roll:[[0,0],[.3,.08],[.9,0]],turn:[[0,0],[.28,.1],[.66,-.1],[.9,0]],steps:[{t:.46,foot:-1,to:[.34,.52],d:.2},{t:.48,foot:1,to:[.44,-.3],d:.2}],push:{t:.52,side:0,fwd:3.4},hold:[.05,.45]},
 snatch:{end:1,segs:[{d:.12,to:[.52,.84,.36],who:1,n:[.2,1,-.2],ease:'io'},{d:.1,to:[.46,.66,.56],who:1,n:[.2,.85,-.5],ease:'in'},{d:.1,to:[.44,BR,.7],who:0},
   {d:.14,to:[.52,.62,.42],who:0,n:[.25,.6,.75]},{d:.18,to:[.64,.84,.02],who:1,n:[.35,.75,.55],ease:'out'},{d:.15,to:[.56,.86,.2],who:1,n:[.25,1,0],ease:'io'}],
  hip:[[0,.21],[.22,.42],[.46,.42],[.79,.22]],shift:[[0,0],[.79,0]],lean:[[0,.32],[.24,.56],[.5,.24],[.79,.32]],
  roll:[[0,0],[.79,0]],turn:[[0,0],[.5,.18],[.79,0]],steps:[{t:.06,foot:-1,to:[.34,.52],d:.18},{t:.44,foot:-1,to:[.42,.02],d:.18},{t:.48,foot:1,to:[.44,-.36],d:.18}],push:{t:.4,side:0,fwd:-3.8}}
};
// Raise only the deepest ball contacts so taller legs can still reach them
for(const m of Object.values(MOVES))for(const g of m.segs)if(g.to[1]>BR+1e-6&&g.to[1]<.75)g.to[1]=(g.to[1]+.75)/2;
function cycleMove(style,speed){const h=max(.85,style.height),w=style.wide,run=clamp(speed/3.8,0,1),y=v=>BR+(v-BR)*h*(1-run*.05),x=.57*w,f=.18+run*.16+(style.front||0),r=1/style.rate,yo=style.yoyo||0;
 return{end:1,segs:[{d:.16*r*(style.hold||1),to:[x+.03+(style.swing||0),y(.98),f+yo],who:1,n:[.3,1,-.05],ease:'out'},{d:.13*r,to:[x,y(.72),f+.09+yo],who:1,n:[.25,1,-.2],ease:'in'},
  {d:.13*r,to:[x-.02,BR,f+.16+yo*.6],who:0},{d:.2*r,to:[x,y(.86),f-yo*.4],who:0,n:[.3,1,0]}]}}
const startPoint=m=>[m.segs[m.segs.length-1].to[0]*(m.end>0?1:-1),m.segs[m.segs.length-1].to[1],m.segs[m.segs.length-1].to[2]];
// Wrist position and hand orientation for a hand resting on the ball at "ball" with contact direction n
function grip(ball,n,s,fingers){n=norm(n);let f=fingers||(n[2]>.45?[s*.1,-1,.15]:[-s*.22,-.2,1]);f=norm(sub(f,mul(n,dot(f,n))));
 return{w:add(add(ball,n,BR+.018),f,-.07),f,n:mul(n,-1)}}
const mixHand=(a,b,t)=>({w:mix3(a.w,b.w,t),f:norm(mix3(a.f,b.f,t)),n:norm(mix3(a.n,b.n,t)),pole:a.pole&&b.pole?mix3(a.pole,b.pole,t):a.pole||b.pole});
const guardHand=(s,k,hip)=>({w:[s*.39,1.03*k-hip,.29],f:norm([-s*.3,.45,1]),n:[-s,0,0]});
const restHand=(s,k,hip,swing=0)=>({w:[s*.265*k,.83*k-hip+abs(swing)*.14,.035+swing*.26],f:norm([0,-1,.1+swing*.6]),n:[-s,0,0],pole:[-s*.12,0,-1]});
// Keep free hands outside the torso
function outsideTorso(h,k,hip){const y=h.w[1];if(y>.85*k-hip&&y<1.6*k-hip){const r=hypot(h.w[0]/.24,h.w[2]/.2);if(r<1&&r>0){h.w=[h.w[0]/r,y,h.w[2]/r]}}return h}
// Evaluate a ball-handling move at time t for a given starting hand
function evalMove(m,t,side,k){
 const flip=v=>[v[0]*side,v[1],v[2]],heights=v=>v[1]<=BR+1e-6?v:[v[0],v[1]*k,v[2]];
 const segs=[];let at=0,from=m.start;
 for(const g of m.segs){const to=heights(flip(g.to));segs.push({a:at,b:at+g.d,from,to,who:g.who,n:g.n&&flip(g.n),ease:g.ease});at+=g.d;from=to}
 let i=segs.findIndex(g=>t<g.b);if(i<0)i=segs.length-1;const g=segs[i],u=clamp((t-g.a)/(g.b-g.a),0,1);
 return{segs,i,g,u,len:at}}
function moveBallLocal(g,u){
 if(g.who){const e=g.ease=='in'?u*u:g.ease=='out'?u*(2-u):smooth(u);return mix3(g.from,g.to,e)}
 const down=g.to[1]<=BR+1e-6;return[mix(g.from[0],g.to[0],u),down?mix(g.from[1],BR,pow(u,1.35)):mix(BR,g.to[1],1-pow(1-u,1.55)),mix(g.from[2],g.to[2],u)]}
// Hands for a move at time t. who=1 means the starting hand (s=side).
function moveHands(E,t,side,k,hip){
 const{segs,len:total}=E;
 return[1,-1].map(s=>{const rel=s*side; // +1 starting hand, -1 receiving hand
  const holding=segs.find(g=>g.who===rel&&t>=g.a&&t<=g.b);
  const startNormal=[.25*s,1,-.05];
  const gripAt=(g,u)=>{const i=segs.indexOf(g),prev=i>0&&segs[i-1].n?segs[i-1].n:startNormal,n=g.who?mix3(prev,g.n,smooth(u*1.6)):g.n;return grip(moveBallLocal(g,u),n,s)};
  if(holding)return gripAt(holding,clamp((t-holding.a)/(holding.b-holding.a),0,1));
  const before=segs.filter(g=>g.who===rel&&g.b<t).pop(),after=segs.find(g=>g.who===rel&&g.a>t);
  // the receiver's first contact is the end of the last flight segment
  let next=null,nextT=0;if(after){const j=segs.indexOf(after),catchSeg=segs[j-1];nextT=after.a;next=grip(catchSeg.to,catchSeg.n||after.n,s)}
  // free arm held out and slightly back (pole is in body space: +x is the player's left)
  const guard={w:[s*.56*k,1.02*k-hip,.1],f:norm([s*.6,-.35,.75]),n:[-s*.3,-1,0],pole:[-s,-.3,-.7]};let h=guard;
  if(before){const last=gripAt(before,1),q=t-before.b;
   if(next&&nextT-before.b<.4){const u=clamp(q/(nextT-before.b),0,1);h=mixHand(last,next,smooth(u));h.w=[h.w[0],h.w[1]-.06*sin(PI*min(1,u*1.5)),h.w[2]]}
   else{const low={w:add(last.w,[0,-1,0],.08),f:norm([0,-.8,.6]),n:[0,-1,0]};h=q<.1?mixHand(last,low,smooth(q/.1)):mixHand(low,guard,smooth((q-.1)/.24))}}
  if(next&&!(before&&nextT-before.b<.4)){const lead=.22;h=mixHand(h,next,smooth(1-(nextT-t)/lead))}
  return outsideTorso(h,k,hip)})}
// ---------- Ball handler: runs the dribble cycle and queued moves
function createHandler(){
 return{hand:1,t:.02,move:null,name:'cycle',queue:[],world:null,count:0,release:null,floor:null,lastSeg:-1,bounced:false,
  reset(hand=this.hand){this.hand=hand;this.t=0;this.move=null;this.name='cycle';this.queue=[];this.lastSeg=-1;this.carry=null},
  step(dt,A,k,style){
   if(!this.move){this.move=cycleMove(style,hypot(A.vx,A.vz));this.name='cycle';this.move.start=this.move.start||null}
   if(!this.move.start){const p=startPoint(this.move);this.move.start=this.carry||[p[0]*this.hand,p[1]*k,p[2]];this.carry=null}
   const M=this.move;let E=evalMove(M,this.t,this.hand,k);
   // queued move starts while the ball is in the hand, so there is never a teleport
   // a new move cancels the current one as soon as the ball touches either hand
   if(this.queue.length&&E.g.who!==0&&(this.name=='cycle'||this.t>((window.DEV?.speed?.()??1)<1?E.len*.6:.02))){const held=moveBallLocal(E.g,E.u),next=this.queue.shift();if(E.g.who===-1)this.hand*=-1;this.begin(next,held,k);E=evalMove(this.move,0,this.hand,k);this.t=0}
   const m=this.move;this.t+=dt*(this.name!='cycle'?sqrt(style.rate)*2.1:this.queue.length?4:1);E=evalMove(m,this.t,this.hand,k);
   const out={E,events:[],push:null};
   if(E.i!=this.lastSeg){const g=E.g;
    if(!g.who&&g.to[1]<=BR+1e-6){this.release=toWorld(A,g.from);const l=toWorld(A,g.to);this.floor=[l[0]+A.vx*(g.b-g.a),BR,l[2]+A.vz*(g.b-g.a)]}
    if(!g.who&&g.from[1]<=BR+1e-6)out.events.push('bounce');this.lastSeg=E.i}
   if(m.push&&this.t>=m.push.t&&!m.pushed){m.pushed=true;out.push={side:m.push.side*this.hand,fwd:m.push.fwd}}
   if(m.steps)for(const s of m.steps)if(this.t>=s.t&&!s.done){s.done=true;const foot=s.foot*this.hand;out.events.push({step:foot,to:[s.to[0]*foot,s.to[1]],d:s.d})}
   const g=E.g,u=E.u;
   if(g.who)this.world=toWorld(A,moveBallLocal(g,u));
   else if(g.to[1]<=BR+1e-6){const l=moveBallLocal(g,u);this.world=[mix(this.release[0],this.floor[0],u),l[1],mix(this.release[2],this.floor[2],u)]}
   else{const l=moveBallLocal(g,u),c=toWorld(A,g.to);this.world=[mix(this.floor[0],c[0],u),l[1],mix(this.floor[2],c[2],u)]}
   const t=this.t,hipRun=.21+hypot(A.vx,A.vz)*.012,key=(n,d)=>m[n]?keyed(m[n],t):d,s=this.hand;
   const hip=key('hip',hipRun+.025*sin(PI*clamp(t/E.len,0,1))),b=[hip*k,key('shift',0)*s,0,key('lean',.3+hypot(A.vx,A.vz)*.04),key('roll',0)*s,-key('turn',0)*s,key('turn',0)*s*.5,.03];
   const run=clamp(hypot(A.vx,A.vz)/3,0,1);const P=style,c=this.clock=(this.clock||0)+dt,sw=(P.sway||0)*sin(c*3);
   b[0]+=((P.hip||0)+(P.bob||0)*abs(sin(c*6)))*k;b[1]+=sw;if(b[0]>.09*k)b[0]=min(.17*k,.09*k+(b[0]-.09*k)*.3); // soften only deep crouches
   b[3]+=(P.lean||0)+(P.rock||0)*sin(c*3.4);b[4]+=(P.roll||0)*s+sw*1.4;b[5]-=(P.turn||0)*s;b[6]+=(P.turn||0)*s*.8;
   A.stanceW=(.4-.14*run)*min(1.3,P.sw||1);A.stanceF=(-.17-(P.sf||0))*s*(1-.6*run);const h=moveHands(E,t,s,k,b[0]);
   this.ease=this.name=='cycle'?min(1,(this.ease||0)+dt*5):0;
   if(P.arm&&this.ease){const i=s>0?1:0,[x,y,z]=P.arm;h[i]=mixHand(h[i],outsideTorso({w:[-s*x*k,y*k-b[0],z],f:norm([-s*.2,.1,1]),n:[s,0,0],pole:[s,-.7,-.4]},k,b[0]),smooth(this.ease))}
   out.pose={b,h};out.holdGlide=m.hold&&t>m.hold[0]&&t<m.hold[1];
   out.finished=t>=E.len&&this.name!='cycle'?this.name:null;
   if(t>=E.len){if(this.name!='cycle'){const l=m.segs[m.segs.length-1].to;this.carry=[l[0]*this.hand,l[1]*k,l[2]]}this.hand*=m.end;this.move=null;this.t=0;this.lastSeg=-1}
   return out},
  begin(name,held,k){const src=MOVES[name],s=this.hand;
   this.move={...src,segs:src.segs,start:held,steps:src.steps.map(x=>({...x})),pushed:false};this.name=name;this.t=0;this.lastSeg=-1;this.count++}}}
// ---------- Footwork: planted in world space, stepping only when needed
function createFeet(x,z){return[1,-1].map(s=>({s,p:[x-s*.2,.08,z],from:null,to:null,t:1,d:.2,local:null,hold:0,pitch:0}))}
function stepFeet(feet,A,D,dt,events,airLift){
 const sp=hypot(A.vx,A.vz),k=D.k;
 for(const e of events)if(e.step){const f=feet[e.step>0?0:1];f.from=[...f.p];f.local=[e.to[0]*k,e.to[1]*k];f.t=0;f.d=e.d;f.hold=.3}
 for(const f of feet){
  if(airLift!==null){const t=toWorld(A,[f.s*.17*k,D.ankle+airLift,.04]);f.p=t;f.t=1;f.pitch=clamp(airLift*1.2,0,.6);f.local=null;continue}
  const home=add(toWorld(A,f.local?[f.local[0],D.ankle,f.local[1]]:[f.s*(A.stanceW||.25-.022*sp)*k,D.ankle,f.s*(A.stanceF||.045)]),[A.vx,0,A.vz],f.local?.04:.17);
  if(f.t<1){f.t=min(1,f.t+dt/f.d);const u=smooth(f.t);f.p=mix3(f.from,home,u);f.p[1]=D.ankle+sin(PI*f.t)*(f.local?.06:.13);f.pitch=sin(PI*f.t)*.35;if(f.t>=1)f.local=null}
  else{f.p[1]=D.ankle;f.pitch=0;f.hold-=dt;const far=hypot(f.p[0]-home[0],f.p[2]-home[2]);
   if((far>(f.hold>0?.55:.22)||far>.7)&&feet.every(o=>o===f||o.t>=.75)){f.from=[...f.p];f.t=0;f.local=null;f.d=.24-.022*min(sp,4)}}
  const ox=f.p[0]-A.x,oz=f.p[2]-A.z,r=hypot(ox,oz),lim=(A.stanceW?.64:.42)*k;if(r>lim){f.p=[A.x+ox*lim/r,f.p[1],A.z+oz*lim/r]}}
 A.stanceW=A.stanceF=0}
// ---------- Non-dribble poses
function relaxedPose(k,sp,clock){const sw=sin(clock*9)*min(1,sp/3),hip=.05+sp*.012;const still=1-min(1,sp/1.5),br=sin(clock*1.9)*still,h=[1,-1].map((s,i)=>{const a=restHand(s,k,hip,(i?-sw:sw)*.7),o=sin(clock*.9+i*1.7)*still;a.w=[a.w[0]+s*(br*.006+o*.004),a.w[1]+br*.006,a.w[2]+o*.018];return a});
 return{b:[hip*k,br*.008,0,.05+sp*.04,0,0,0,0],h}}
function idlePose(k,t){const br=sin(t*1.9),hip=.012+br*.004;
 const spinW=[.30*k,1.50*k+br*.006,.25];
 return{b:[hip,.025*sin(t*.55),0,.015+br*.008,.02*sin(t*.55),.05*sin(t*.4),-.12*sin(t*.4)-.06,-.03],
  h:[{w:spinW,f:norm([0,1,.12]),n:[-.15,-.1,1],pole:[-.6,-1,.1]},restHand(-1,k,hip,sin(t*.9)*.05)],
  ballLocal:[spinW[0],spinW[1]+.19+BR,spinW[2]+.02]}}
function defensePose(k,t,contest){const low={b:[.24*k,.02*sin(t*5),0,.34,0,0,0,-.05],h:[1,-1].map(s=>({w:[s*.62*k,1.08*k,.24],f:norm([s,.2,.3]),n:[0,0,1]}))};
 if(contest<=0)return low;const hi={b:[.02,0,0,.04,0,0,0,-.18],h:[{w:[.2*k,2.22*k,.3],f:[0,1,.2],n:[0,0,1],pole:[-1,0,.3]},{w:[-.38*k,1.3*k,.3],f:norm([0,.5,1]),n:[1,0,0]}]};return mixPose(low,hi,contest)}
const mixPose=(a,b,t)=>({b:a.b.map((v,i)=>mix(v,b.b[i],t)),h:[mixHand(a.h[0],b.h[0],t),mixHand(a.h[1],b.h[1],t)]});
// ---------- Jump shot
const lerpObj=(a,b,t)=>Object.fromEntries(Object.keys(a).filter(k=>typeof a[k]=='number').map(k=>[k,mix(a[k],b[k],t)]));
function shotStyle(an){const T=DATA.anims;return{...T.jumpBase[an.jumpBase],...lerpObj(T.release[an.release1],T.release[an.release2],an.releaseBlend)}}
const SET=.62,keyedV=(keys,t)=>[0,1,2].map(i=>keyed(keys.map(([a,v])=>[a,v[i]]),t));
const shotJump=(st,u)=>st.jump*max(0,1-((u-.62)/.26)**2);
function shotFrame(st,D,u,from){const k=D.k,jump=shotJump(st,u),hip=keyed([[0,.1],[.24,st.dip+.05],[.45,.01],[.84,0],[.92,.18],[1,.08]],u)*k,lift=jump-hip;
 const set=[st.side,st.setU*k,st.setF],rel=[st.side*.85,st.relU*k,st.relF];
 const ball=keyedV([[0,from],[.2,[.14,1.02*k-hip,.34]],[.36,[.15,1.42*k+lift,.34]],[.54,[set[0],set[1]+lift,set[2]]],[.62,[set[0],set[1]+lift+.03,set[2]]],[.68,[rel[0],rel[1]+lift,rel[2]]]],u);
 const sn=keyedV([[0,[1,.2,-.2]],[.2,[.5,-.1,-.85]],[.4,[.1,-.8,-.6]],[.54,[0,-.92,-.4]],[.68,[0,-.55,-.83]]],u),sf=keyedV([[0,[-.2,0,1]],[.2,[0,.3,1]],[.4,[0,.4,-.2]],[.54,[0,.2,-1]],[.62,[0,.3,-1]],[.68,[0,1,-.2]]],u);
 const shoot=grip(ball,sn,1,sf),guide=grip(ball,keyedV([[0,[-1,.3,0]],[.3,[-1,-.15,-.2]],[.66,[-1,0,0]]],u),-1,[0,1,-.1]);
 shoot.pole=keyedV([[0,[-1,-.4,-.6]],[.36,[-.35,-.8,.6]],[.62,[-.3,-.2,1]]],u);guide.pole=[1,-.5,.2];
 const follow={w:[rel[0]*.9,rel[1]+lift-.07,rel[2]-.04],f:norm([0,-.75,1]),n:norm([0,-1,-.75]),pole:[-.4,-.3,1]};
 const off={w:[-.3*k,rel[1]+lift-.28,.3],f:[0,1,0],n:[1,0,0],pole:[1,-.5,.2]},w=smooth((u-.66)/.08),down=smooth((u-.86)/.14);
 const h=[mixHand(mixHand(shoot,follow,w),guardHand(1,k,hip),down*.6),mixHand(mixHand(guide,off,w),guardHand(-1,k,hip),down)];
 const air=keyed([[0,0],[.3,0],[.55,1],[.82,1],[1,0]],u),sp=(st.spread||0)*air,legs=(st.kick||sp)&&jump>.03?[[.17+sp,0,(st.kick||0)*air],[-.17-sp,0,-(st.kick||0)*.4*air]]:null;
 return{legs,pose:{b:[hip,0,0,keyed([[0,.2],[.24,.24],[.4,.03],[.62,-.03],[1,.06]],u)-(st.lean||0)*air,0,keyed([[0,0],[.35,.16],[.8,.12],[1,0]],u)+(st.tw||0)*air,-.08,keyed([[0,0],[.5,-.12],[1,0]],u)],h},ball,jump}}
// ---------- Finishes at the rim. "legs" are scripted foot positions [r, height above the body's ground, f].
const DUNK_T=1.55,SLAM=.62,LAYUP_T=1.05,LAYUP_RELEASE=.68;
const legsAt=(keys,u)=>keys.map(k=>keyedV(k,u));
function placeLegs(A,D,legs,jump){legs.forEach((l,i)=>{const f=A.feet[i];f.p=toWorld(A,[l[0]*D.k,D.ankle+jump+l[1]*D.k,l[2]*D.k]);f.t=1;f.local=null;f.pitch=clamp(jump*.5+l[1],0,.7)})}
// One-foot takeoff: two running steps, left foot plants, right knee drives up, both legs trail at the slam
const DUNK_R=[[0,[.17,0,0]],[.09,[.17,.2,.22]],[.17,[.17,0,.38]],[.27,[.17,0,-.22]],[.35,[.17,.18,-.3]],[.45,[.17,.56,.3]],[.57,[.18,.34,-.05]],[.64,[.18,.3,-.26]],[.73,[.18,.16,.24]],[.82,[.2,.1,.06]],[.94,[.24,0,.06]]];
const DUNK_L=[[0,[-.17,0,0]],[.09,[-.17,0,-.3]],[.18,[-.17,.18,-.34]],[.27,[-.17,.18,.14]],[.34,[-.17,0,.3]],[.45,[-.17,.1,-.3]],[.57,[-.18,.3,-.4]],[.64,[-.18,.24,-.34]],[.73,[-.18,.12,.3]],[.82,[-.2,.08,.1]],[.94,[-.24,0,-.06]]];
// x, height (x body scale), z of the ball in flight; legs are the airborne left/right ankle shape
// cock = where the ball is wound up [right, height, behind(-)]; tilt = side lean of the body (+ is to the right)
const DUNKS={
 "TWO-HAND BACK SCRATCHER":{two:true,hang:1,arch:-.28,tilt:0,cock:[0,1.93,-.29]},
 "ONE-HAND BACK SCRATCHER":{hang:1,arch:-.25,tilt:-.08,cock:[.24,1.9,-.3]},
 "TWO-HAND SIDE-TILT BACK SCRATCHER":{two:true,hang:1,arch:-.22,tilt:.42,cock:[.06,1.93,-.28]},
 "TWO-HAND LEFT-TILT BACK SCRATCHER":{two:true,hang:1,arch:-.22,tilt:-.42,cock:[-.06,1.93,-.28]},
 "ONE-HAND SIDE-TILT BACK SCRATCHER":{hang:1,arch:-.2,tilt:-.45,cock:[.22,1.9,-.29]},
 "TWO-HAND DEEP ARCH SCRATCHER":{two:true,hang:1,arch:-.46,tilt:0,cock:[0,1.84,-.34]},
 "ONE-HAND SIDE TOMAHAWK":{hang:1,arch:-.18,tilt:-.3,cock:[.5,2.02,-.18]},
 "TWO-HAND POWER DUNK":{two:true,hang:1,arch:-.14,tilt:0,cock:[0,2.16,-.08]}};
// both feet jump and kick back together on two-hand dunks
const TWO_LEGS=s=>[[0,[s*.17,0,0]],[.17,[s*.2,0,.12]],[.34,[s*.2,0,0]],[.43,[s*.18,.1,-.1]],[.53,[s*.18,.34,-.36]],[.62,[s*.18,.24,-.14]],[.74,[s*.2,.12,.04]],[.9,[s*.23,0,.05]],[1,[s*.23,0,.04]]];
// right knee drives up and forward, left leg trails behind, then both come down to land
const RUN_R=[[0,[.17,0,0]],[.12,[.17,.18,.28]],[.22,[.17,0,.3]],[.34,[.17,.04,-.12]],[.42,[.17,.42,.24]],[.5,[.18,.6,.38]],[.58,[.19,.46,.34]],[.66,[.2,.2,.2]],[.76,[.2,.1,.1]],[.9,[.24,0,.06]],[1,[.23,0,.04]]];
const RUN_L=[[0,[-.17,0,0]],[.12,[-.17,0,-.26]],[.22,[-.17,.2,.02]],[.32,[-.16,0,.24]],[.4,[-.17,.02,-.08]],[.48,[-.19,.22,-.46]],[.56,[-.2,.3,-.48]],[.66,[-.2,.18,-.18]],[.76,[-.2,.08,0]],[.9,[-.24,0,.02]],[1,[-.23,0,.04]]];
function dunkFrame(kind,D,u,from,blocked,boost){if(kind==='mix'){const all=Object.keys(DUNKS);kind=all[Math.floor(performance.now()/2500)%all.length]}const k=D.k,st=DUNKS[kind]||Object.values(DUNKS)[0],two=!!st.two;
 const J=clamp(3.27-(D.top-.055)-D.upper-D.fore,.75,1.35),sq=x=>x*x;
 const s=clamp((u-.34)/(SLAM-.34),0,1),H=boost==null?.4:boost;
 const jump=u<SLAM?J*s+4*H*s*(1-s):u<.74?J-.07*sin(PI*(u-SLAM)/(.74-SLAM)):u<.9?J*(1-sq((u-.74)/.16)):0;
 const hip=keyed([[0,.08],[.17,.17],[.31,.4],[.37,.02],[.44,0],[.88,0],[.93,.45],[.97,.28],[1,.1]],u)*k,lift=jump-hip;
 const lean=keyed([[0,.2],[.17,.28],[.33,.24],[.42,0],[.52,st.arch],[.56,st.arch],[.63,.14],[.74,.05],[.88,.08],[.93,.34],[1,.12]],u);
 const tilt=keyed([[0,0],[.34,0],[.5,st.tilt],[.57,st.tilt],[.66,0],[1,0]],u);
 // arms are posed on the upright body, then carried along with the torso's arch and side tilt
 const wy=D.pelvis+D.waist+lift;
 const turn=v=>{const x=v[0]*cos(tilt)+v[1]*sin(tilt),y=v[1]*cos(tilt)-v[0]*sin(tilt);return[x,y*cos(lean)-v[2]*sin(lean),v[2]*cos(lean)+y*sin(lean)]};
 const carry=p=>{const r=turn([p[0],p[1]-wy,p[2]]);return[r[0],r[1]+wy,r[2]]};
 const c=st.cock,x=two?0:.26,Y=y=>y*k+lift;
 const path=keyedV([[0,from],[.17,[x*.6,1.05*k-hip,.34]],[.33,[x,1.15*k-hip,.33]],[.41,[x,Y(1.52),.4]],[.47,[x,Y(2.08),.22]],[.52,[c[0],Y(c[1]),c[2]]],[.56,[c[0],Y(c[1]),c[2]]],[.59,[two?0:.2,Y(2.2),.02]],[SLAM,[two?0:.14,hoop[1]+.17,.42]]].flatMap(q=>!st.swing?[q]:q[0]===.47?st.swing.map(([t,p])=>[t,[p[0],Y(p[1]),p[2]]]):q[0]>.4&&q[0]<.57?[]:[q]),u);
 const carried=smooth((u-.36)/.08)*(1-smooth((u-.57)/.05)),ball=mix3(path,carry(path),carried);
 // elbow directions are in body space, where +x is the player's LEFT: the right elbow needs -x
 const elbow=(sd,a)=>{const p=keyedV([[0,[1,-.5,-.5]],[.33,[1,-.6,-.2]],[.45,[.55,-.3,1]],[.55,[.45,.3,1]],[SLAM,[1,-.1,.4]]],a);return[-sd*p[0],p[1],p[2]]};
 const hold=(n,sd)=>{const h=grip(ball,turn(n),sd,turn([0,.8,.6]));h.pole=elbow(sd,u);return h};
 const back=keyed([[0,0],[.4,0],[.52,1],[.56,1],[SLAM,0]],u);
 const main=two?hold([1,.05,0],1):hold(norm(mix3(mix3([.8,.3,0],[0,.9,-.3],smooth((u-.58)/.04)),[0,-.6,-.8],back)),1);
 const freeW=carry(keyedV([[0,[-.32,1*k,.2]],[.33,[-.3,1.12*k-hip,.28]],[.46,[-.42,Y(1.5),.34]],[.56,[-.46,Y(1.42),.3]],[.65,[-.42,Y(1.25),.2]],[1,[-.34,.95*k,.08]]],u));
 const free={w:freeW,f:norm(turn([-.25,.2,1])),n:[1,0,0],pole:[1,-1,-.25]};
 const other=two?hold([-1,.05,0],-1):free;
 // on the rim: hands stay shoulder-width on their own sides, then let go to balance the landing
 const sag=rimState.pitch*.4,rimHand=sd=>({w:[sd*.23,hoop[1]-.01-sag,.22],f:norm([0,-.2,1]),n:[0,-1,0],pole:[-sd,-.3,.35]});
 const land=sd=>({w:[sd*.44*k,1.12*k-hip,.26],f:norm([sd*.2,-.4,1]),n:[-sd,0,0],pole:[-sd,-.4,-.5]});
 const w=blocked?0:smooth((u-SLAM+.025)/.05),off=smooth((u-.75)/.11),rest=smooth((u-.93)/.07);
 const finish=(h,sd)=>mixHand(mixHand(h,land(sd),off),restHand(sd,k,hip),rest);
 const h0=finish(mixHand(main,rimHand(1),w),1),h1=finish(two?mixHand(other,rimHand(-1),w):other,-1);
 const sw=u>SLAM?sin((u-SLAM)*22)*max(0,1-(u-SLAM)/.22):0;
 const legs=legsAt(st.legs||(two?[TWO_LEGS(1),TWO_LEGS(-1)]:[RUN_R,RUN_L]),u).map(q=>[q[0],q[1],q[2]+sw*.16]);
 return{pose:{b:[hip,0,0,lean-sw*.1,tilt,0,0,keyed([[0,0],[.42,-.2],[.62,.1],[1,0]],u)],h:[h0,h1]},ball,jump,legs}}
// Layup: gather to the hip, step right-left, jump off the left foot with the right knee up, finger roll
const LAY_R=[[0,[.17,0,0]],[.1,[.17,.18,.25]],[.2,[.17,0,.38]],[.32,[.17,0,-.16]],[.43,[.17,.2,-.2]],[.56,[.16,.6,.32]],[.71,[.17,.54,.28]],[.85,[.2,.16,.1]],[.93,[.24,0,.02]]];
const LAY_L=[[0,[-.17,0,0]],[.1,[-.17,0,-.28]],[.24,[-.17,.22,-.06]],[.36,[-.17,0,.32]],[.45,[-.17,0,.02]],[.56,[-.17,.04,-.16]],[.8,[-.18,.14,-.1]],[.93,[-.24,0,.04]]];
function layupFrame(D,u,from,side){const k=D.k,J=.74*k;
 const jump=keyed([[0,0],[.42,0],[.52,J*.72],[.64,J],[.72,J*.98],[.84,J*.55],[.92,0],[1,0]],u),hip=keyed([[0,.1],[.2,.16],[.4,.22],[.48,0],[.86,0],[.93,.28],[1,.1]],u)*k,lift=jump-hip;
 const start=[from[0]*side,from[1],from[2]]; // everything below is authored right-handed
 const ball=keyedV([[0,start],[.2,[.22,1.04*k-hip,.3]],[.4,[.3,1.18*k-hip,.2]],[.54,[.28,1.85*k+lift,.26]],[LAYUP_RELEASE,[.16,D.reach+lift+.02,.34]]],u);
 const shoot=grip(ball,keyedV([[0,[.8,.3,-.2]],[.3,[.3,-.3,-.9]],[.54,[0,-.85,-.5]],[.68,[0,-.95,-.25]]],u),1,keyedV([[0,[-.2,0,1]],[.4,[0,.4,.8]],[.68,[0,.75,.65]]],u));shoot.pole=[.6,-.6,.5];
 const guide=grip(ball,[-.95,.15,.1],-1,[0,.2,1]);guide.pole=[1,-.6,-.3];
 const roll={w:[.15,D.reach+lift-.06,.36],f:norm([0,.55,.85]),n:norm([0,.8,-.55]),pole:[.6,-.4,.5]},guard={w:[-.44*k,1.48*k+lift,.28],f:norm([.1,.75,.65]),n:[1,0,0],pole:[1,-.8,-.3]};
 const h0=mixHand(mixHand(shoot,roll,smooth((u-.68)/.07)),restHand(1,k,hip),smooth((u-.84)/.16)),h1=mixHand(mixHand(guide,guard,smooth((u-.52)/.1)),restHand(-1,k,hip),smooth((u-.82)/.18));
 let pose={b:[hip,0,0,keyed([[0,.2],[.4,.28],[.55,.02],[.68,-.06],[.92,.28],[1,.14]],u),0,keyed([[0,0],[.55,.18],[.75,.1],[1,0]],u),-.06,keyed([[0,0],[.6,-.24],[.85,0]],u)],h:[h0,h1]},legs=legsAt([LAY_R,LAY_L],u),b=ball;
 if(side<0){const flip=v=>[-v[0],v[1],v[2]],hand=h=>({w:flip(h.w),f:flip(h.f),n:flip(h.n),pole:h.pole&&flip(h.pole)});
  const p=pose.b;pose={b:[p[0],-p[1],p[2],p[3],-p[4],-p[5],-p[6],p[7]],h:[hand(h1),hand(h0)]};legs=[flip(legs[1]),flip(legs[0])];b=flip(ball)}
 return{pose,ball:b,jump,legs}}
// ---------- Celebrations layered over whatever the body is doing
const CELEBRATE_T=1.8;
function celebratePose(kind,D,t,base){const k=D.k,w=smooth(t/.28)*smooth((CELEBRATE_T-t)/.35),p=mixPose(base,base,0);
 if(kind=='fist'){const pump=abs(sin(t*6.2)),c={b:[.1*k*(1-pump),0,0,.14,0,0,0,-.05],h:[{w:[.3*k,(1.28+.3*pump)*k,.3],f:norm([-.3,1,-.2]),n:[-1,0,0],pole:[-.3,-1,0]},restHand(-1,k,.08)]};return[mixPose(p,c,w),0]}
 if(kind=='goggles'){const eye=D.head+.0,c={b:[.02,.04*sin(t*5),0,-.04,0,0,0,-.04],h:[1,-1].map(s=>({w:[s*.17*k,eye-.09,.2],f:norm([-s*.75,.65,0]),n:[0,0,-1],pole:[-s,-.6,.3]}))};return[mixPose(p,c,w),0]}
 const x=extraCelebration(kind,D,t);if(x)return[mixPose(p,x,w),0];
 const c={b:[.04,0,0,.02,0,0,0,-.08],h:[{w:[.3*k,2.12*k,.1],f:[0,1,0],n:[0,0,1],pole:[-1,-.2,.2]},restHand(-1,k,.04,sin(t*8)*.5)]};
 return[mixPose(p,c,w),PI*smooth(t/.5)*smooth((CELEBRATE_T-t)/.45)]}
// Short decaying offset whenever the animation source changes, so nothing snaps
function createBlender(){return{key:'',last:null,off:null,t:0,
 apply(key,pose,dt){const flat=p=>[...p.b,...p.h.flatMap(h=>[...h.w,...h.f,...h.n,...(h.pole||[NaN,0,0])])];const cur=flat(pose);
  if(key!==this.key&&this.last){this.off=this.last.map((v,i)=>Number.isNaN(v-cur[i])?0:v-cur[i]);this.t=0}this.key=key;
  this.t+=dt;const w=this.off?1-smooth(this.t/(key=='dunk'?.24:.09)):0,v=cur.map((x,i)=>x+(w?this.off[i]*w:0));this.last=v;if(!w)return pose;
  let i=8;return{b:v.slice(0,8),h:pose.h.map(h=>{const r={w:v.slice(i,i+3),f:v.slice(i+3,i+6),n:v.slice(i+6,i+9),pole:h.pole?v.slice(i+9,i+12):undefined};i+=12;return r})}}}}
function toRigPose(A,pose,jump,yawAdd,feet){const a={x:A.x,z:A.z,yaw:A.yaw+yawAdd},[hip,shift,fz,lean,roll,twist,headYaw,headPitch]=pose.b,R=actorRight(a.yaw),F=actorFwd(a.yaw);
 const dir=v=>norm(add(add([0,v[1],0],R,v[0]),F,v[2]));
 return{x:a.x,z:a.z,yaw:a.yaw,jump,hip,shift,fz,lean,roll,twist,headYaw,headPitch,feet,
  arms:pose.h.map(h=>({wrist:add(toWorld(a,[h.w[0],h.w[1],h.w[2]]),[0,0,0],0),finger:dir(h.f),palm:dir(h.n),pole:h.pole?[h.pole[0],h.pole[1],h.pole[2]]:null}))}}
// s: 1 right hand, -1 left. x is distance out from the middle, y is height
function extraCelebration(kind,D,t){const k=D.k,e=D.head,a=sin(t*9),H=(s,x,y,z,f=[0,1,0],n=[-s,0,0],px=1)=>({w:[s*x*k,y,z],f:norm(f),n,pole:[-s*px,-.6,-.2]});
 const rest=s=>restHand(s,k,0),P=(r,l,b={})=>({b:[b.hip||0,b.shift||0,0,b.lean||0,b.roll||0,b.twist||0,b.yaw||0,b.head||0],h:[r,l]});
 switch(kind){
  case'bow':return P(H(1,.08,e-.1,.12,[-1,0,0]),H(-1,.2,e-.12,.62,[0,0,1]),{twist:.4,yaw:-.3});
  case'sleep':return P(H(1,.02,e-.06,.14,[-1,.5,0]),H(-1,.06,e-.12,.14,[1,.5,0]),{roll:.22,head:.18});
  case'small':return P(H(1,.26,.95*k+a*.04,.42,[0,0,1],[0,-1,0]),rest(-1),{hip:.14*k,lean:.3,head:.2});
  case'shrug':return P(H(1,.52,1.45*k+abs(a)*.02,.2,[1,0,.4],[0,1,0]),H(-1,.52,1.45*k+abs(a)*.02,.2,[-1,0,.4],[0,1,0]),{head:-.1});
  case'three':return P(H(1,.13,e+.02+a*.03,.1,[-.6,.6,0]),rest(-1),{roll:a*.03});
  case'ice':return P(H(1,.12,1.05*k+abs(a)*.05,.3,[-.5,0,1],[0,1,0]),H(-1,.2,1.12*k,.38,[1,0,.3],[0,1,0]),{lean:.1});
  case'shimmy':return P(H(1,.4,1.2*k,.2,[0,0,1]),H(-1,.4,1.2*k,.2,[0,0,1]),{twist:sin(t*18)*.28,lean:-.1});
  case'flex':return P(H(1,.34,1.86*k,.02,[-.7,.7,0]),H(-1,.34,1.86*k,.02,[.7,.7,0]),{lean:-.14,hip:.05*k});
  case'crown':return P(H(1,.14,e+.2,.02,[-1,0,0],[0,-1,0]),H(-1,.14,e+.2,.02,[1,0,0],[0,-1,0]));
  case'heart':return P(H(1,.02,1.38*k,.2+max(0,a)*.08,[-1,.2,0],[0,0,-1]),rest(-1));
  case'airplane':return P(H(1,.82,1.56*k,0,[1,0,0],[0,-1,0]),H(-1,.82,1.56*k,0,[-1,0,0],[0,-1,0]),{roll:sin(t*4)*.3,lean:.2});
  case'salute':return P(H(1,.1,e+.05,.11,[-1,.3,0],[0,-1,0]),rest(-1),{lean:-.04})}
 return null}

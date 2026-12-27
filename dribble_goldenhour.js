'use strict';
// CLASSIC DRIBBLE PACKAGE: the original dribbling, as its own choice under "Dribble style".
// Keeps the old package's file name and key, so a saved selection still works.
(()=>{
DATA.anims.dribbleStyle.goldenhour={name:'Classic Package',rate:1,height:1,wide:1,pack:'gh'};
// the rest hooks into game code, so it waits until every script has loaded
addEventListener('DOMContentLoaded',()=>{
const MOVES={
 cross:{end:-1,segs:[{d:.16,to:[.52,.80,.22],who:1,n:[.85,.5,-.1],ease:'io'},{d:.09,to:[.33,.62,.42],who:1,n:[.8,.6,-.1],ease:'in'},
   {d:.10,to:[0,BR,.50],who:0},{d:.11,to:[-.42,.60,.36],who:0,n:[-.85,.5,0]},{d:.12,to:[-.50,.70,.14],who:-1,n:[-.7,.7,.1],ease:'out'},{d:.14,to:[-.40,.86,.22],who:-1,n:[-.2,1,0],ease:'io'}],
  hip:[[0,.11],[.16,.19],[.36,.29],[.52,.24],[.72,.11]],shift:[[0,0],[.17,.13],[.36,-.01],[.54,-.13],[.72,0]],lean:[[0,.2],[.16,.24],[.36,.4],[.72,.18]],
  roll:[[0,0],[.17,.15],[.36,-.03],[.52,-.15],[.72,0]],turn:[[0,0],[.16,.24],[.36,-.04],[.52,-.24],[.72,0]],
  steps:[{t:.02,foot:1,to:[.47,.14],d:.15},{t:.36,foot:-1,to:[.54,.08],d:.17}],push:{t:.36,side:-2.7,fwd:.4}},
 between:{end:-1,segs:[{d:.16,to:[.47,.76,.10],who:1,n:[.8,.6,.1],ease:'io'},{d:.09,to:[.30,.58,.08],who:1,n:[.85,.5,.1],ease:'in'},
   {d:.10,to:[0,BR,.04],who:0},{d:.12,to:[-.40,.62,-.04],who:0,n:[-.8,.55,-.2]},{d:.13,to:[-.50,.72,.05],who:-1,n:[-.7,.7,0],ease:'out'},{d:.13,to:[-.40,.86,.22],who:-1,n:[-.2,1,0],ease:'io'}],
  hip:[[0,.12],[.2,.26],[.36,.34],[.55,.25],[.73,.11]],shift:[[0,0],[.18,.07],[.45,-.07],[.73,0]],lean:[[0,.2],[.3,.36],[.73,.18]],
  roll:[[0,0],[.2,.08],[.5,-.08],[.73,0]],turn:[[0,0],[.18,.2],[.5,-.2],[.73,0]],
  steps:[{t:0,foot:-1,to:[.29,.38],d:.18},{t:.02,foot:1,to:[.31,-.26],d:.18},{t:.52,foot:-1,to:[.3,.08],d:.18}],push:{t:.45,side:-1.8,fwd:.7}},
 behind:{end:-1,segs:[{d:.17,to:[.48,.82,-.04],who:1,n:[.8,.55,.2],ease:'io'},{d:.11,to:[.36,.74,-.29],who:1,n:[.55,.55,.62],ease:'in'},
   {d:.11,to:[-.02,BR,-.42],who:0},{d:.13,to:[-.44,.70,-.12],who:0,n:[-.6,.65,-.45]},{d:.12,to:[-.50,.74,.10],who:-1,n:[-.8,.6,-.1],ease:'out'},{d:.13,to:[-.40,.86,.22],who:-1,n:[-.2,1,0],ease:'io'}],
  hip:[[0,.11],[.28,.2],[.5,.24],[.77,.11]],shift:[[0,0],[.2,.09],[.55,-.1],[.77,0]],lean:[[0,.18],[.3,.2],[.77,.18]],
  roll:[[0,0],[.25,.08],[.55,-.1],[.77,0]],turn:[[0,0],[.22,.28],[.55,-.28],[.77,0]],
  steps:[{t:.04,foot:1,to:[.36,.22],d:.18},{t:.4,foot:-1,to:[.46,.16],d:.2}],push:{t:.44,side:-2.2,fwd:1.1}},
 hesi:{end:1,segs:[{d:.2,to:[.47,1.0,.24],who:1,n:[.35,.93,-.1],ease:'out'},{d:.18,to:[.47,1.04,.20],who:1,n:[.3,.95,-.1],ease:'io'},{d:.09,to:[.43,.76,.36],who:1,n:[.3,.9,-.3],ease:'in'},
   {d:.10,to:[.40,BR,.52],who:0},{d:.13,to:[.40,.68,.36],who:0,n:[.3,.93,-.2]},{d:.12,to:[.40,.86,.22],who:1,n:[.2,1,0],ease:'out'}],
  hip:[[0,.11],[.22,.03],[.38,.03],[.55,.27],[.82,.11]],shift:[[0,0],[.82,0]],lean:[[0,.18],[.25,.02],[.4,.04],[.56,.42],[.82,.18]],
  roll:[[0,0],[.82,0]],turn:[[0,0],[.25,.06],[.6,-.08],[.82,0]],steps:[{t:.42,foot:-1,to:[.24,.4],d:.18}],push:{t:.48,side:0,fwd:3.4},hold:[.05,.42]},
 snatch:{end:1,segs:[{d:.1,to:[.40,.85,.32],who:1,n:[.2,1,-.2],ease:'io'},{d:.09,to:[.36,.70,.50],who:1,n:[.2,.85,-.5],ease:'in'},{d:.09,to:[.34,BR,.64],who:0},
   {d:.13,to:[.38,.68,.42],who:0,n:[.25,.6,.75]},{d:.17,to:[.46,.88,.03],who:1,n:[.35,.75,.55],ease:'out'},{d:.14,to:[.40,.86,.22],who:1,n:[.2,1,0],ease:'io'}],
  hip:[[0,.11],[.2,.26],[.42,.28],[.72,.12]],shift:[[0,0],[.72,0]],lean:[[0,.2],[.22,.44],[.45,.14],[.72,.18]],
  roll:[[0,0],[.72,0]],turn:[[0,0],[.45,.14],[.72,0]],steps:[{t:.06,foot:-1,to:[.25,.38],d:.16},{t:.42,foot:-1,to:[.26,-.06],d:.16},{t:.46,foot:1,to:[.3,-.22],d:.16}],push:{t:.38,side:0,fwd:-3.8}}
};
function oldCycle(style,speed){const h=style.height,w=style.wide,run=clamp(speed/3.8,0,1),y=v=>BR+(v-BR)*h*(1-run*.05),x=.41*w,f=.22+run*.16,r=1/style.rate;
 return{end:1,segs:[{d:.13*r,to:[x+.01,y(.95),f+.02],who:1,n:[.25,1,-.05],ease:'out'},{d:.12*r,to:[x,y(.73),f+.08],who:1,n:[.2,1,-.15],ease:'in'},
  {d:.12*r,to:[x,BR,f+.15],who:0},{d:.17*r,to:[x,y(.86),f],who:0,n:[.25,1,0]}]}}
function oldHands(E,t,side,k,hip){
 const{segs,len:total}=E;
 return[1,-1].map(s=>{const rel=s*side; // +1 starting hand, -1 receiving hand
  const holding=segs.find(g=>g.who===rel&&t>=g.a&&t<=g.b);
  const startNormal=[.25*s,1,-.05];
  const gripAt=(g,u)=>{const i=segs.indexOf(g),prev=i>0&&segs[i-1].n?segs[i-1].n:startNormal,n=g.who?mix3(prev,g.n,smooth(u*1.6)):g.n;return grip(moveBallLocal(g,u),n,s)};
  if(holding)return gripAt(holding,clamp((t-holding.a)/(holding.b-holding.a),0,1));
  const before=segs.filter(g=>g.who===rel&&g.b<t).pop(),after=segs.find(g=>g.who===rel&&g.a>t);
  // the receiver's first contact is the end of the last flight segment
  let next=null,nextT=0;if(after){const j=segs.indexOf(after),catchSeg=segs[j-1];nextT=after.a;next=grip(catchSeg.to,catchSeg.n||after.n,s)}
  const guard=guardHand(s,k,hip);let h=guard;
  if(before){const last=gripAt(before,1),q=t-before.b;
   if(next&&nextT-before.b<.4){const u=clamp(q/(nextT-before.b),0,1);h=mixHand(last,next,smooth(u));h.w=[h.w[0],h.w[1]-.06*sin(PI*min(1,u*1.5)),h.w[2]]}
   else{const low={w:add(last.w,[0,-1,0],.08),f:norm([0,-.8,.6]),n:[0,-1,0]};h=q<.1?mixHand(last,low,smooth(q/.1)):mixHand(low,guard,smooth((q-.1)/.24))}}
  if(next&&!(before&&nextT-before.b<.4)){const lead=.22;h=mixHand(h,next,smooth(1-(nextT-t)/lead))}
  return outsideTorso(h,k,hip)})}
function oldStep(dt,A,k,style){
   if(!this.move){this.move=oldCycle(style,hypot(A.vx,A.vz));this.name='cycle';this.move.start=this.move.start||null}
   if(!this.move.start){const p=startPoint(this.move);this.move.start=this.carry||[p[0]*this.hand,p[1]*k,p[2]];this.carry=null}
   const M=this.move;let E=evalMove(M,this.t,this.hand,k);
   // queued move starts while the ball is in the hand, so there is never a teleport
   // a new move cancels the current one as soon as the ball touches either hand
   if(this.queue.length&&E.g.who!==0&&(this.name=='cycle'||this.t>.02)){const held=moveBallLocal(E.g,E.u),next=this.queue.shift();if(E.g.who===-1)this.hand*=-1;oldBegin.call(this,next,held,k);E=evalMove(this.move,0,this.hand,k);this.t=0}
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
   const t=this.t,hipRun=.09+hypot(A.vx,A.vz)*.02,key=(n,d)=>m[n]?keyed(m[n],t):d,s=this.hand;
   const hip=key('hip',hipRun+(E.i==1?.015:0)),b=[hip*k,key('shift',0)*s,0,key('lean',.14+hypot(A.vx,A.vz)*.04),key('roll',0)*s,-key('turn',0)*s,key('turn',0)*s*.5,.03];
   out.pose={b,h:oldHands(E,t,s,k,b[0])};out.holdGlide=m.hold&&t>m.hold[0]&&t<m.hold[1];
   out.finished=t>=E.len&&this.name!='cycle'?this.name:null;
   if(t>=E.len){this.hand*=m.end;this.move=null;this.t=0;this.lastSeg=-1}
   return out}
function oldFeet(feet,A,D,dt,events,airLift){
 const sp=hypot(A.vx,A.vz),k=D.k;
 for(const e of events)if(e.step){const f=feet[e.step>0?0:1];f.from=[...f.p];f.local=[e.to[0]*k,e.to[1]*k];f.t=0;f.d=e.d;f.hold=.3}
 for(const f of feet){
  if(airLift!==null){const t=toWorld(A,[f.s*.17*k,D.ankle+airLift,.04]);f.p=t;f.t=1;f.pitch=clamp(airLift*1.2,0,.6);f.local=null;continue}
  const home=add(toWorld(A,f.local?[f.local[0],D.ankle,f.local[1]]:[f.s*(.25-.022*sp)*k,D.ankle,f.s*.045]),[A.vx,0,A.vz],f.local?.04:.17);
  if(f.t<1){f.t=min(1,f.t+dt/f.d);const u=smooth(f.t);f.p=mix3(f.from,home,u);f.p[1]=D.ankle+sin(PI*f.t)*(f.local?.06:.13);f.pitch=sin(PI*f.t)*.35;if(f.t>=1)f.local=null}
  else{f.p[1]=D.ankle;f.pitch=0;f.hold-=dt;const far=hypot(f.p[0]-home[0],f.p[2]-home[2]);
   if((far>(f.hold>0?.55:.22)||far>.7)&&feet.every(o=>o===f||o.t>=.75)){f.from=[...f.p];f.t=0;f.local=null;f.d=.24-.022*min(sp,4)}}}}
function oldBegin(name,held,k){const src=MOVES[name],s=this.hand;
 this.move={...src,segs:src.segs,start:held,steps:src.steps.map(x=>({...x})),pushed:false};this.name=name;this.t=0;this.lastSeg=-1;this.count++}
const h=game.handler,baseStep=h.step,baseCycle=cycleMove;
cycleMove=(style,speed)=>style.pack=='gh'?oldCycle(style,speed):baseCycle(style,speed);
// original footwork (no leg-length limit) for your player while this package is on
const baseFeet=stepFeet;
stepFeet=(feet,A,...rest)=>A===me&&h.gh?oldFeet(feet,A,...rest):baseFeet(feet,A,...rest);
h.step=function(dt,A,k,style){
 const old=style.pack=='gh';
 if(old!==!!this.gh){this.gh=old;this.move=null;this.name='cycle';this.t=0;this.lastSeg=-1;this.carry=null}
 return old?oldStep.call(this,dt,A,k,style):baseStep.call(this,dt,A,k,style)};
});
})();

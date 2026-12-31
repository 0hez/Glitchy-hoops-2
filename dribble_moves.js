'use strict';
// Only Spin and Half Spin are rebuilt here (from reference clips). Every other move plays the original capture.
// Each ball key is [time 0..1, x, height, z, who]. +x is the side the move STARTS on.
// who: 0 = starting hand, 1 = other hand, 'f' = bounce on the floor. The hand is always built around the ball.
window.MCA=(()=>{
const F='f';
// feet: [time, start-side foot x, z, lift, other foot x, z, lift]
const SQUARE=[[0,.24,.04,0,-.24,-.02,0],[1,.24,.04,0,-.24,-.02,0]];
const SPLIT=[.24,-.34,0,-.24,.38,0],FLIPPED=[.24,.38,0,-.24,-.34,0];
const CROSS=[[0,.43,.84,.2,0],[.2,.42,.9,.28,0],[.5,0,F,.46,F],[.8,-.43,.82,.28,1],[1,-.43,.84,.2,1]];
const M={
 // Spin, from the 2K26 basic spin clip: drop low, plant the off foot, swing the ball-side leg round, ball on the hip, hand off late
 spin:{dur:.92,to:1,crouch:.4,lean:.16,travel:[-.12,.55],turn:u=>Math.PI*2*clamp((u-.04)/.92,0,1),
  feet:[[0,.24,.04,0,-.24,-.02,0],[.14,.36,-.14,0,-.1,.1,0],[.34,.46,-.2,.12,-.07,.04,0],[.54,.4,.1,.15,-.07,.02,0],[.72,.3,.24,0,-.1,0,0],[.86,.26,.02,0,-.28,.22,.09],[1,.24,.04,0,-.24,-.02,0]],
  ball:[[0,.43,.82,.2,0],[.14,.47,.72,.12,0],[.32,.46,.68,-.02,0],[.6,.42,.7,0,0],[.74,.24,.54,.2,0],[.84,0,F,.42,F],[.93,-.4,.62,.28,1],[1,-.43,.82,.2,1]]},
 // Half Spin, from the 2K26 half spin clip: low dribble, long plant step, half turn with the ball gathered, snap back and explode
 turn:{dur:1,to:0,crouch:.42,lean:.22,travel:[.2,.55],turn:u=>Math.PI*Math.sin(Math.PI*u),
  feet:[[0,.24,.04,0,-.24,-.02,0],[.2,.28,-.22,0,-.18,.36,.08],[.38,.34,-.2,.1,-.1,.14,0],[.55,.36,.14,0,-.12,.06,0],[.72,.28,-.18,0,-.24,.3,.12],[.86,.26,-.34,0,-.22,.46,0],[1,.24,.04,0,-.24,-.02,0]],
  ball:[[0,.43,.82,.2,0],[.12,.5,.62,.28,0],[.22,.54,F,.26,F],[.34,.46,.7,.08,0],[.54,.42,.78,.02,0],[.68,.47,.68,.2,0],[.8,.56,F,.44,F],[.9,.5,.58,.36,0],[1,.43,.82,.2,0]]}};
const ease=t=>t*t*(3-2*t),lerp=(a,b,t)=>a+(b-a)*t;
const find=(keys,u)=>{let i=0;while(i<keys.length-2&&u>keys[i+1][0])i++;return[keys[i],keys[i+1],clamp((u-keys[i][0])/(keys[i+1][0]-keys[i][0]),0,1),i]};
function sample(id,u,D,mir){
 const m=M[id],s=mir?-1:1,k=D.k,hand=h=>mir?1-h:h;
 const bend=ease(clamp(Math.min(u/.25,(1-u)/.25),0,1)),crouch=lerp(.12,m.crouch,bend)*k;
 // ball
 const[a,b,t,i]=find(m.ball,u),p0=m.ball[i-1]||a,p3=m.ball[i+2]||b,down=b[4]===F,up=a[4]===F,held=!down&&!up;
 const cr=(j)=>{const v0=p0[j],v1=a[j],v2=b[j],v3=p3[j],t2=t*t,t3=t2*t;return .5*(2*v1+(v2-v0)*t+(2*v0-5*v1+4*v2-v3)*t2+(3*v1-v0-3*v2+v3)*t3)};
 const x=(held?cr(1):lerp(a[1],b[1],t))*k*s,z=(held?cr(3):lerp(a[3],b[3],t))*k;
 const y=down?lerp(a[2]*k,BR,Math.pow(t,1.6)):up?lerp(BR,b[2]*k,1-Math.pow(1-t,1.6)):lerp(a[2],b[2],ease(t))*k;
 const ball=[x,y,z],who=held?(t<.5?a[4]:b[4]):down?a[4]:b[4];
 // hands: the palm sits on top of (and a little outside) the ball
 const at=(P,i)=>{const side=i?-1:1,n=norm([-side*.3*Math.sign(P[0]*side||1),-1,0]),f=norm([side*.1,-.25,1]);
  return{w:sub(sub(P,mul(f,.07)),mul(n,BR+.018)),f,n,pole:[-side,-.35,-.7]}};
 const guard=i=>{const side=i?-1:1;return{w:[side*.44*k,1.02*k-crouch*.6,.2],f:norm([side*.25,-.55,1]),n:[0,-1,0],pole:[-side,-.4,-.6]}};
 const blend=(g,h,w)=>({w:mix3(g.w,h.w,w),f:norm(mix3(g.f,h.f,w)),n:norm(mix3(g.n,h.n,w)),pole:mix3(g.pole,h.pole,w)});
 const h=[0,1].map(n=>{const own=mir?1-n:n; // n = hand on screen, own = 0 starting / 1 other
  if(held&&(a[4]===own||b[4]===own))return at(ball,n);
  const P=q=>[q[1]*k*s,q[2]*k,q[3]*k];
  if(down&&a[4]===own)return blend(at(P(a),n),guard(n),ease(clamp(t*1.6-.3,0,1)));
  if(up&&b[4]===own)return blend(guard(n),at(P(b),n),ease(clamp(t*1.4,0,1)));
  if(down&&m.ball[i+2]&&m.ball[i+2][4]===own)return blend(guard(n),at(P(m.ball[i+2]),n),ease(t)*.6);
  return guard(n)});
 // feet
 const[fa,fb,ft]=find(m.feet||SQUARE,u),fv=j=>lerp(fa[j],fb[j],ease(ft));
 const pair=[1,4].map(o=>({p:[fv(o)*k*s,D.ankle+fv(o+2)*k,fv(o+1)*k],pitch:fv(o+2)*2}));
 const feet=mir?[pair[1],pair[0]]:pair;
 const lean=.1+(m.lean||0)*bend,twist=(m.twist||0)*Math.sin(Math.PI*u)*s;
 // turn>0 in data = away from the ball hand
 const yaw=m.turn?m.turn(ease(clamp((u-.06)/.88,0,1)))*s:0;
 return{b:{pose:{b:[crouch,0,0,lean,0,twist,0,.03],h},feet,yaw},ball:{p:ball,hand:hand(who),held},travel:[(m.travel?.[0]||0)*s,m.travel?.[1]||0]}}
const hits=(id)=>M[id].ball.filter(q=>q[4]===F).map(q=>q[0]);
return{moves:M,sample,hits}})();

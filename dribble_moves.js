'use strict';
// Hand-built versions of the mocap package moves. Wide Cross and Crouch Cross stay as captured.
// Each ball key is [time 0..1, x, height, z, who]. +x is the side the move STARTS on.
// who: 0 = starting hand, 1 = other hand, 'f' = bounce on the floor. The hand is always built around the ball.
window.MCA=(()=>{
const F='f';
// feet: [time, start-side foot x, z, lift, other foot x, z, lift]
const SQUARE=[[0,.24,.04,0,-.24,-.02,0],[1,.24,.04,0,-.24,-.02,0]];
const SPLIT=[.24,-.34,0,-.24,.38,0],FLIPPED=[.24,.38,0,-.24,-.34,0];
const CROSS=[[0,.43,.84,.2,0],[.2,.42,.9,.28,0],[.5,0,F,.46,F],[.8,-.43,.82,.28,1],[1,-.43,.84,.2,1]];
const M={
 cross:{dur:.5,to:1,crouch:.17,ball:CROSS,lean:.08,twist:-.18,travel:[-.3,0]},
 low:{dur:.5,to:1,crouch:.34,ball:[[0,.43,.72,.22,0],[.2,.45,.56,.32,0],[.5,0,F,.46,F],[.78,-.45,.54,.32,1],[1,-.43,.74,.2,1]],lean:.14,travel:[-.35,0]},
 between:{dur:.56,to:1,crouch:.3,feet:[[0,.24,.04,0,-.24,0,0],[.2,...SPLIT],[.82,...SPLIT],[1,.24,.04,0,-.24,0,0]],
  ball:[[0,.43,.8,.22,0],[.24,.4,.66,.24,0],[.52,0,F,.02,F],[.78,-.43,.62,-.2,1],[1,-.44,.8,.14,1]]},
 between2:{dur:.66,to:1,crouch:.3,feet:[[0,...FLIPPED],[.1,.25,.14,.09,-.25,-.1,.09],[.24,...SPLIT],[.85,...SPLIT],[1,.24,.04,0,-.24,0,0]],
  ball:[[0,.45,.8,.2,0],[.34,.4,.66,.24,0],[.58,0,F,.02,F],[.82,-.43,.62,-.2,1],[1,-.44,.8,.14,1]]},
 double:{dur:1,to:0,crouch:.3,feet:[[0,.24,.04,0,-.24,0,0],[.1,...SPLIT],[.44,...SPLIT],[.53,.26,.02,.09,-.26,.02,.09],[.62,...FLIPPED],[.9,...FLIPPED],[1,.24,.04,0,-.24,0,0]],
  ball:[[0,.43,.8,.22,0],[.12,.4,.66,.24,0],[.28,0,F,.02,F],[.42,-.45,.62,-.18,1],[.52,-.52,.72,.06,1],[.62,-.4,.66,.24,1],[.77,0,F,.02,F],[.91,.43,.62,-.2,0],[1,.44,.8,.14,0]]},
 behind:{dur:.62,to:1,crouch:.2,lean:-.14,ball:[[0,.45,.86,.08,0],[.2,.45,.88,-.24,0],[.32,.32,.82,-.42,0],[.54,0,F,-.52,F],[.76,-.36,.8,-.38,1],[.88,-.5,.82,-.08,1],[1,-.44,.84,.18,1]]},
 wrap:{dur:.62,to:1,crouch:.16,lean:-.16,ball:[[0,.45,.92,.14,0],[.18,.48,.96,-.16,0],[.36,.26,.98,-.38,0],[.5,0,.98,-.42,0],[.56,-.04,.98,-.42,1],[.7,-.3,.97,-.37,1],[.85,-.49,.93,-.14,1],[1,-.44,.84,.18,1]]},
 spin:{dur:1.05,to:1,crouch:.13,lean:-.06,body:[.03,.05,.16],turn:u=>Math.PI*2*u,
  feet:[[0,.22,.04,0,-.22,-.02,0],[.18,.24,-.08,0,-.12,.06,0],[.38,.3,-.12,.08,-.1,.02,0],[.58,.24,.08,.07,-.1,0,0],[.76,.2,.12,0,-.16,.02,.07],[1,.22,.04,0,-.22,-.02,0]],
  ball:[[0,.42,.94,.2,0],[.1,.44,.9,.18,0],[.2,.5,F,.16,F],[.32,.46,.92,.04,0],[.55,.42,.96,0,0],[.7,.3,.84,.16,0],[.82,0,F,.4,F],[.92,-.4,.82,.26,1],[1,-.43,.94,.2,1]]},
 turn:{dur:.95,to:0,crouch:.14,lean:-.05,body:[.05,.06,.14],turn:u=>Math.PI*Math.sin(Math.PI*u),
  feet:[[0,.22,.04,0,-.22,-.02,0],[.22,.24,-.1,0,-.18,.18,.07],[.45,.28,-.06,.07,-.12,.08,0],[.68,.24,.06,0,-.14,0,.06],[.84,.22,-.1,0,-.22,.18,0],[1,.22,.04,0,-.22,-.02,0]],
  ball:[[0,.42,.94,.2,0],[.12,.48,.86,.22,0],[.24,.52,F,.2,F],[.36,.46,.9,.08,0],[.55,.42,.96,.06,0],[.7,.46,.88,.18,0],[.82,.52,F,.3,F],[.92,.47,.86,.26,0],[1,.42,.94,.2,0]]},
 lunge:{dur:.6,to:0,crouch:.38,lean:.14,travel:[0,.6],feet:[[0,.24,.04,0,-.24,0,0],[.2,.26,-.22,0,-.24,.3,.1],[.45,.26,-.34,0,-.24,.52,0],[.78,.26,-.3,0,-.24,.46,0],[1,.24,.04,0,-.24,0,0]],
  ball:[[0,.43,.8,.2,0],[.24,.52,.62,.28,0],[.5,.6,F,.34,F],[.76,.52,.6,.3,0],[1,.43,.82,.2,0]]},
 hop:{dur:.58,to:1,crouch:.24,travel:[-.55,.15],ball:CROSS,feet:[[0,.24,.04,0,-.24,0,0],[.35,.3,.04,.15,-.3,0,.15],[.65,.3,.04,0,-.3,0,0],[1,.24,.04,0,-.24,0,0]]},
 drop:{dur:.5,to:0,crouch:.38,lean:.1,feet:[[0,.24,.04,0,-.24,0,0],[.4,.32,-.18,0,-.3,.16,0],[1,.24,.04,0,-.24,0,0]],
  ball:[[0,.43,.84,.2,0],[.2,.45,.92,.22,0],[.48,.5,F,.3,F],[.74,.5,.5,.3,0],[1,.43,.8,.2,0]]},
 inout:{dur:.62,to:0,crouch:.22,lean:.06,twist:.2,ball:[[0,.43,.84,.22,0],[.2,.28,.9,.42,0],[.4,.06,.84,.46,0],[.64,.56,.86,.3,0],[.82,.54,F,.28,F],[1,.43,.84,.2,0]]},
 quick:{dur:.72,to:0,crouch:.28,lean:.08,ball:[[0,.43,.82,.2,0],[.1,.42,.84,.28,0],[.26,0,F,.46,F],[.42,-.43,.72,.28,1],[.56,-.42,.82,.28,1],[.72,0,F,.46,F],[.9,.43,.72,.28,0],[1,.43,.8,.2,0]]},
 snatch:{dur:.68,to:1,crouch:.3,lean:.16,travel:[-.3,-.7],feet:[[0,.24,.04,0,-.24,0,0],[.3,.26,0,0,-.26,.3,0],[.65,.26,.14,0,-.3,-.36,.1],[1,.24,.04,0,-.24,0,0]],
  ball:[[0,.43,.84,.2,0],[.14,.42,.86,.3,0],[.36,0,F,.54,F],[.56,-.42,.68,.44,1],[.76,-.45,.82,.14,1],[1,-.43,.84,.18,1]]}};
// Body motion for every move: weight sway, shoulder dip and chest turn, plus a push step where there was none
const BODY={cross:[.13,.14,.24],low:[.11,.13,.2],between:[.07,.08,.2],between2:[.08,.09,.22],double:[.08,.08,.2],behind:[.09,.08,.26],wrap:[.07,.05,.28],
 lunge:[.08,.1,.16],hop:[.12,.11,.18],drop:[.08,.12,.16],inout:[.14,.16,.24],quick:[.12,.13,.2],snatch:[.12,.13,.24]};
const PUSH=[[0,.24,.04,0,-.24,-.02,0],[.2,.33,.06,0,-.24,-.02,0],[.55,.28,.02,0,-.32,.08,.07],[.8,.24,.02,0,-.35,.06,0],[1,.24,.04,0,-.24,-.02,0]];
for(const[id,q]of Object.entries(M)){if(BODY[id]){q.body=BODY[id];q.crouch*=id==='low'?.8:.65;q.lean=(q.lean||0)*.4-.03}
 if(!q.feet&&q.to)q.feet=PUSH}
const SWAP=[[0,0],[.22,1],[.5,.15],[.76,-1],[1,0]],SAME=[[0,0],[.24,1],[.54,-.55],[.78,.4],[1,0]];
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
 const W=m.to?SWAP:SAME,[w0,w1,wt]=find(W,u),sw=lerp(w0[1],w1[1],ease(wt))*s,[sway,dip,chest]=m.body||[0,0,0];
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
 const lean=.1+(m.lean||0)*bend,twist=(m.twist||0)*Math.sin(Math.PI*u)*s+chest*sw;
 // turn>0 in data = away from the ball hand
 const yaw=m.turn?m.turn(ease(clamp((u-.06)/.88,0,1)))*s:0;
 return{b:{pose:{b:[crouch,sway*sw*k,0,lean,dip*sw,twist,0,.03],h},feet,yaw},ball:{p:ball,hand:hand(who),held},travel:[(m.travel?.[0]||0)*s,m.travel?.[1]||0]}}
const hits=(id)=>M[id].ball.filter(q=>q[4]===F).map(q=>q[0]);
return{moves:M,sample,hits}})();

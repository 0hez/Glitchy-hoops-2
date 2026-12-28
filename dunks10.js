'use strict';
// TEN DUNKS. All jump off two feet. Keys match the "Dunk package" menu.
addEventListener('DOMContentLoaded',()=>{
// one leg: planted through the gather, then [height, forward(+)/behind(-)] at rise, cock-back and slam
const leg=(x,rise,cock,slam)=>[[0,[x,0,0]],[.17,[x,0,.1]],[.34,[x,0,0]],[.42,[x,...rise]],[.52,[x*1.15,...cock]],[SLAM,[x*1.15,...slam]],[.74,[x*1.2,.1,.08]],[.9,[x*1.35,0,.05]],[1,[x*1.35,0,.04]]];
const both=(rise,cock,slam)=>[leg(.17,rise,cock,slam),leg(-.17,rise,cock,slam)],split=(r,l)=>[leg(.2,...r),leg(-.23,...l)];
const tuck=both([.2,-.25],[.5,-.46],[.2,-.08]),wide=split([[.2,-.2],[.4,-.38],[.15,.05]],[[.1,.05],[.16,.16],[.08,.1]]),hang=both([.1,-.1],[.22,-.2],[.08,.1]),knees=both([.28,.22],[.48,.3],[.18,.18]);
for(const k of Object.keys(DUNKS))delete DUNKS[k];
Object.assign(DUNKS,{
 one:{two:true,hang:1,arch:-.46,tilt:0,cock:[0,1.9,-.38],legs:tuck},
 two:{hang:1,arch:-.3,tilt:-.1,cock:[.28,2.02,-.42],legs:wide},
 tomahawk:{hang:1,arch:-.22,tilt:0,cock:[.24,2.08,-.34],legs:hang},
 cradle:{hang:1,arch:-.12,tilt:.2,cock:[.36,1.5,-.1],legs:knees,swing:[[.45,[.1,1.35,.38]],[.5,[.48,1.45,.1]],[.55,[.42,2.05,-.2]]]},
 windmill:{hang:1,arch:-.16,tilt:-.2,cock:[.45,1.4,-.35],legs:wide,swing:[[.43,[.2,1.15,.3]],[.48,[.42,1.1,-.25]],[.53,[.55,1.75,-.45]],[.57,[.4,2.3,-.1]]]},
 power:{two:true,hang:1,arch:-.14,tilt:0,cock:[0,2.22,-.1],legs:knees},
 side:{hang:1,arch:-.18,tilt:-.34,cock:[.62,1.98,-.2],legs:wide},
 one_scratch:{hang:1,arch:-.4,tilt:0,cock:[.16,1.82,-.4],legs:tuck},
 statue:{hang:1,arch:-.06,tilt:0,cock:[.3,2.36,0],legs:hang},
 pump:{two:true,hang:1,arch:-.2,tilt:0,cock:[0,2.1,-.3],legs:tuck,swing:[[.45,[0,2.15,.2]],[.5,[0,1.35,.35]],[.55,[0,2.1,-.3]]]}});
});
// spins, bigger ball paths, and Mix as the new default
addEventListener('DOMContentLoaded',()=>{
Object.assign(DUNKS.side,{spin:1});Object.assign(DUNKS.statue,{spin:1,swing:[[.45,[.5,1.2,.1]],[.52,[.65,1.5,-.3]],[.57,[.35,2.3,.1]]]});
Object.assign(DUNKS.tomahawk,{swing:[[.45,[.2,1.5,.35]],[.52,[.2,2.0,-.5]],[.57,[.2,2.3,-.3]]]});
Object.assign(DUNKS.cradle,{swing:[[.43,[-.2,1.2,.35]],[.48,[.55,.95,.15]],[.54,[.6,1.9,-.2]],[.57,[.3,2.3,0]]]});
let spin=0;const base=dunkFrame,rig=toRigPose;
const turn=(p,a)=>[p[0]*cos(a)-p[2]*sin(a),p[1],p[0]*sin(a)+p[2]*cos(a)];
dunkFrame=(kind,D,u,...r)=>{if(kind==='mix'){const all=Object.keys(DUNKS);kind=all[floor(performance.now()/2500)%all.length]}
 const out=base(kind,D,u,...r),st=DUNKS[kind];spin=st&&st.spin?2*PI*smooth((u-.35)/(SLAM-.39)):0;
 if(spin){out.ball=turn(out.ball,spin);out.legs=out.legs.map(l=>turn(l,spin))}return out};
toRigPose=(A,pose,jump,yawAdd,feet)=>{const a=A===me?spin:0;if(a)spin=0;return rig(A,pose,jump,yawAdd+a,feet)};
});
try{if(!localStorage.getItem('ghh.mixDunk')){for(const key of['ghh.profile.v1','ghh-chars']){const v=JSON.parse(localStorage.getItem(key));if(!v)continue;for(const c of key==='ghh-chars'?Object.values(v):[v])if(c&&c.animations)c.animations.dunk='mix';localStorage.setItem(key,JSON.stringify(v))}localStorage.setItem('ghh.mixDunk','1')}}catch{}
for(const m of Object.values(DATA.models))if(m.anim)m.anim.dunk='mix';

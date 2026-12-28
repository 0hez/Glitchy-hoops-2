'use strict';
// MOCAP DUNK: the only dunk for now. Body, arms and legs follow the capture; the slam itself still finishes on the rim.
addEventListener('DOMContentLoaded',()=>{
for(const k of Object.keys(DUNKS))delete DUNKS[k];
DUNKS['MOCAP DUNK']={two:false,hang:1,arch:-.2,tilt:0,cock:[.24,1.9,-.2]};
const base=dunkFrame;
dunkFrame=(kind,D,u,from,blocked,boost)=>{const out=base(kind,D,u,from,blocked,boost);
 if(u<.3||u>.92)return out;
 const f=clamp(u<SLAM?(u-.34)/(SLAM-.34)*8:8+(u-SLAM)/(.9-SLAM)*6,0,14),i=f|0,j=min(14,i+1),r=DUNKCAP[i].map((v,n)=>mix(v,DUNKCAP[j][n],f-i));
 const w=smooth((u-.3)/.07)*(1-smooth((u-.84)/.08)),reach=w*(1-smooth((u-SLAM+.07)/.05)*(1-smooth((u-.66)/.08)));
 const arm=D.upper+D.fore,L=D.legU+D.legL,lift=out.jump-out.pose.b[0];
 const hands=[1,-1].map((s,n)=>{const o=7+n*12,h={w:[s*D.shoulderX+r[o]*arm,D.top-.055+lift+r[o+1]*arm,r[o+2]*arm],f:norm(r.slice(o+3,o+6)),n:norm(r.slice(o+6,o+9)),pole:r.slice(o+9,o+12)};return mixHand(out.pose.h[n],h,reach)});
 const b=[...out.pose.b];b[3]=mix(b[3],r[3],w);b[4]=mix(b[4],r[4],w);b[5]=mix(b[5],r[5],w);
 const legs=out.legs.map((q,n)=>{const o=31+n*4;return mix3(q,[r[o]*L,r[o+1]*L,r[o+2]*L],w)});
 const main=hands[0].w[1]>=hands[1].w[1]?0:1,held=add(add(hands[main].w,hands[main].f,.07),hands[main].n,BR);
 return{pose:{b,h:hands},ball:mix3(out.ball,held,reach),jump:out.jump,legs}}});

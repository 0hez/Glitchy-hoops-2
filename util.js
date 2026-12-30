'use strict';
const {sin,cos,max,min,hypot,floor,random,PI,abs,sqrt,pow,ceil}=Math;
const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const mul=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const len=a=>hypot(a[0],a[1],a[2]);
const norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const mix=(a,b,t)=>a+(b-a)*t;
const mix3=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
const clamp=(v,a,b)=>min(b,max(a,v));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// Critically damped spring on a vector: state {v:[..],d:[..]}
function springVec(s,goal,w,dt){for(let i=0;i<s.v.length;i++){s.d[i]+=((goal[i]-s.v[i])*w*w-2*w*s.d[i])*dt;s.v[i]+=s.d[i]*dt}return s.v}
// Smooth keyframes [[t,value],...]
function keyed(keys,t){if(t<=keys[0][0])return keys[0][1];for(let i=1;i<keys.length;i++)if(t<=keys[i][0]){const[a,p]=keys[i-1],[b,q]=keys[i];return mix(p,q,smooth((t-a)/(b-a)))}return keys[keys.length-1][1]}
// Two-bone IK: returns [middle joint, end joint]
function ik(a,t,l1,l2,pole){let d=sub(t,a);const L=clamp(len(d),abs(l1-l2)+.02,l1+l2-.001);d=norm(d);
 const x=(l1*l1-l2*l2+L*L)/(2*L),y=sqrt(max(0,l1*l1-x*x)),p=norm(sub(pole,mul(d,dot(pole,d))));
 return[add(add(a,d,x),p,y),add(a,d,L)]}
// 3x3 rotations stored as [X,Y,Z] basis columns
const rot=(M,v)=>[M[0][0]*v[0]+M[1][0]*v[1]+M[2][0]*v[2],M[0][1]*v[0]+M[1][1]*v[1]+M[2][1]*v[2],M[0][2]*v[0]+M[1][2]*v[1]+M[2][2]*v[2]];
const mmul=(A,B)=>[rot(A,B[0]),rot(A,B[1]),rot(A,B[2])];
const transpose=M=>[[M[0][0],M[1][0],M[2][0]],[M[0][1],M[1][1],M[2][1]],[M[0][2],M[1][2],M[2][2]]];
function axisAngle(a,th){const[x,y,z]=norm(a),c=cos(th),s=sin(th),C=1-c;
 return[[c+x*x*C,y*x*C+z*s,z*x*C-y*s],[x*y*C-z*s,c+y*y*C,z*y*C+x*s],[x*z*C+y*s,y*z*C-x*s,c+z*z*C]]}
function align(a,b){a=norm(a);b=norm(b);const c=dot(a,b),ax=cross(a,b);
 if(len(ax)<1e-5)return c>0?[[1,0,0],[0,1,0],[0,0,1]]:axisAngle(abs(a[0])<.9?cross(a,[1,0,0]):cross(a,[0,1,0]),PI);
 return axisAngle(ax,Math.acos(clamp(c,-1,1)))}

let arcadeTarget=0;const capOf=()=>window.v1v1?.()?21:arcadeTarget||(game.mode=='park'?11:21);

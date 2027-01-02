'use strict';
// Glock mode: FBX animations retargeted onto the game's 15 bones, real gun mesh, sound, blood.
(()=>{
const A=GUNDATA,NAMES='Hips Spine2 Head RightArm RightForeArm RightHand LeftArm LeftForeArm LeftHand RightUpLeg RightLeg RightFoot LeftUpLeg LeftLeg LeftFoot'.split(' ');
const G={on:false,pitch:0,low:0,calm:0,t:0,shotT:9,parts:[],stains:[],swapped:false,cam:null,legs:null};
window.GUN=G;
const qm=([x,y,z,w])=>[[1-2*(y*y+z*z),2*(x*y+z*w),2*(x*z-y*w)],[2*(x*y-z*w),1-2*(x*x+z*z),2*(y*z+x*w)],[2*(x*z+y*w),2*(y*z-x*w),1-2*(x*x+y*y)]];
const rnd=a=>(random()-.5)*a,ease=v=>smooth(clamp(v,0,1));
function frame(an,t){const n=an.f.length-1,u=clamp(t/an.dur,0,1)*n,i=min(n-1,u|0),f=u-i,a=an.f[i],b=an.f[i+1];
 return{h:mix3(a.h,b.h,f),q:a.q.map((q,k)=>{const r=b.q[k],s=q.reduce((p,v,j)=>p+v*r[j],0)<0?-1:1,m=q.map((v,j)=>v+(r[j]*s-v)*f),l=Math.hypot(...m);return qm(m.map(v=>v/l))})}}
// FK with the game's bone lengths and the file's joint rotations. opt: legs (keep walking legs), arms (gesture targets)
function retarget(actor,an,t,opt={}){
 const D=actor.character.dims,{limbs}=D.parts||(D.parts=bodyParts(D)),F=frame(an,t),R=an.rest,Y=basis(actor.yaw),out=new Float32Array(240),J={bones:out,arms:[],legs:[],hands:[]};
 const set=(i,M,cur,bind)=>{const d=sub(cur,rot(M,bind));out.set([...M[0],0,...M[1],0,...M[2],0,...d,1],i*16)};
 const sc=D.pelvis/R.Hips[1],P=D.pelvis,pb=[0,P,0],wb=[0,P+D.waist,0],hb=[0,D.top+.06,0];
 const del=k=>mmul(Y,F.q[k]),Rp=del(0),Rc=del(1),Rh=del(2);
 const LB=opt.legs&&opt.legs.bones,at_=(i,b)=>{const{R,t}=boneAt(LB,i);return add(rot(R,b),t)};
 const pelvis=LB?at_(0,pb):add([actor.x,0,actor.z],rot(Y,[(F.h[0]-R.Hips[0])*sc,F.h[1]*sc,(F.h[2]-R.Hips[2])*sc]));
 const waist=add(pelvis,rot(Rp,sub(wb,pb))),on=b=>add(waist,rot(Rc,sub(b,wb))),neck=on(hb);
 set(0,Rp,pelvis,pb);set(1,Rc,waist,wb);set(2,Rh,neck,hb);
 J.pelvis=pelvis;J.neck=neck;J.head=add(neck,rot(Rh,[0,D.head-D.top-.06,0]));J.chest=on([0,D.top-.12,0]);
 [1,-1].forEach((s,i)=>{const L=limbs[s],side=L.sh[0]>0?'Left':'Right',b=NAMES.indexOf(side+'Arm'),a=s>0?3:6,sh=on(L.sh);
  const td=norm(sub(R[side+'Hand'],R[side+'Arm'])),fb=L.dir,nb=norm(sub([s,0,0],mul(fb,fb[0]*s))),T=transpose([fb,nb,cross(fb,nb)]),B=mmul([td,[0,-1,0],cross(td,[0,-1,0])],T);
  let Ru=mmul(del(b),B),Rf=mmul(del(b+1),B),Rw=mmul(del(b+2),B),el=add(sh,rot(Ru,sub(L.el,L.sh))),wr=add(el,rot(Rf,sub(L.wr,L.el)));
  const g=opt.arms&&opt.arms[side];
  if(g){[el,wr]=ik(sh,g.wrist,D.upper,D.fore,rot(Y,[side=='Left'?.8:-.8,-.6,-.2]));const base=mmul(Y,B),d0=rot(Y,td);
   Ru=mmul(align(d0,norm(sub(el,sh))),base);Rf=mmul(align(d0,norm(sub(wr,el))),base);const f=norm(g.finger),n=norm(sub(g.palm,mul(f,dot(f,g.palm))));Rw=mmul([f,n,cross(f,n)],T)}
  set(a,Ru,sh,L.sh);set(a+1,Rf,el,L.el);set(a+2,Rw,wr,L.wr);J.arms[i]=[sh,el,wr];J.hands[i]=add(wr,rot(Rw,fb),.08);
  if(side=='Right')J.grip={wr,f:norm(rot(Rw,fb)),n:norm(rot(Rw,nb))}});
 [1,-1].forEach((s,i)=>{const L=limbs[s],side=L.hip[0]>0?'Left':'Right',b=NAMES.indexOf(side+'UpLeg'),l=s>0?9:12;
  if(LB){out.set(LB.subarray(l*16,(l+3)*16),l*16);J.legs[i]=[at_(l,L.hip),at_(l+1,L.kn),at_(l+2,L.an)];return}
  const Rt=mmul(del(b),align(norm(sub(L.kn,L.hip)),norm(sub(R[side+'Leg'],R[side+'UpLeg'])))),Rs=mmul(del(b+1),align(norm(sub(L.an,L.kn)),norm(sub(R[side+'Foot'],R[side+'Leg'])))),hip=add(pelvis,rot(Rp,sub(L.hip,pb))),kn=add(hip,rot(Rt,sub(L.kn,L.hip))),an_=add(kn,rot(Rs,sub(L.an,L.kn)));
  set(l,Rt,hip,L.hip);set(l+1,Rs,kn,L.kn);set(l+2,del(b+2),an_,L.an);J.legs[i]=[hip,kn,an_]});
 return J}
// ---------- sound: slices of the uploaded file (clip in, cock back, one shot)
let ac,buf;const SND={mag:[.62,1.55],rack:[3.22,.5],shot:[4.59,.27]};
async function loadSound(){if(ac)return ac.resume();ac=new AudioContext();try{buf=await ac.decodeAudioData(await(await fetch('gun.mp3')).arrayBuffer())}catch(e){console.warn('gun.mp3 failed',e)}}
function play(k){if(!buf)return;const s=ac.createBufferSource();s.buffer=buf;s.connect(ac.destination);s.start(0,...SND[k])}
// ---------- holding pose
const READY=2.2;
function basePose(me_,legs){
 const t=G.t,k=me_.character.dims.k,opt={legs};let J=retarget(me_,A.shoot,G.shotT<A.shoot.dur?G.shotT:0,opt);
 if(t<READY){const Y=basis(me_.yaw),c=J.chest,at=v=>add(c,rot(Y,v.map(x=>x*k))),fw=rot(Y,[0,.1,1]),gun=at([-.08,-.12,.34]),seat=ease((t-.25)/1.1),
   rack=t>1.6?sin(PI*clamp((t-1.6)/.5,0,1)):0;
  const left=t<1.55?mix3(at([.24,-.55,.05]),add(gun,[0,-.14*k,0]),seat):mix3(add(gun,[0,-.14*k,0]),add(add(gun,norm(fw),(-.02-.06*rack)*k),[0,.07*k,0]),ease((t-1.55)/.2));
  J=retarget(me_,A.shoot,0,{legs,arms:{Right:{wrist:add(gun,norm(fw),-.07*k),finger:fw,palm:rot(Y,[1,0,0])},Left:{wrist:left,finger:rot(Y,[-.7,.3,.5]),palm:[0,t<1.55?1:-1,0]}}});G.rack=rack}
 else G.rack=G.shotT<.09?1:0;
 return J}
// swing both arms so the barrel points exactly at the spot being shot
function holdPose(me_,legs){let J=tiltPose(me_,legs);if(!G.aim||G.t<READY)return J;
 const D=me_.character.dims,grip=J.grip;let f=grip.f,n=grip.n;const b=new Float32Array(J.bones),
  kick=.12*sin(PI*min(1,G.shotT/.18)); // recoil right after the shot
 for(let pass=0;pass<2;pass++){const K=joints(me_.character,b),i=D.parts.limbs[1].sh[0]>0?1:0;
  const m=gunFrame({grip:{wr:K.arms[i][2],f,n}},D.k).muzzle,to=sub(G.aim,m);if(len(to)<.5)break;
  const M=align(f,norm(add(norm(to),[0,kick,0])));
  [1,-1].forEach((s,j)=>{const a=s>0?3:6;turn(b,M,K.arms[j][0],[0,0,0],a,a+3)});f=norm(rot(M,f));n=norm(rot(M,n))}
 const K=joints(me_.character,b);K.grip={wr:K.arms[D.parts.limbs[1].sh[0]>0?1:0][2],f,n};K.hands=K.arms.map(x=>x[2]);return K}
function tiltPose(me_,legs){
 const J=basePose(me_,legs),p=G.pitch*ease((G.t-1.6)/.6);if(abs(p)<.01)return J;
 const D=me_.character.dims,b=new Float32Array(J.bones),f=rot(basis(me_.yaw),[0,0,1]),tilt=v=>align(f,norm(add(mul(f,cos(p*v)),[0,sin(p*v),0])));
 const{R,t}=boneAt(b,1);turn(b,tilt(.35),add(rot(R,[0,D.pelvis+D.waist,0]),t),[0,0,0],1,9);
 let K=joints(me_.character,b);turn(b,tilt(.2),K.neck,[0,0,0],2,3);
 // both shoulders sit on the tilt axis, so the two hands stay together on the gun
 [1,-1].forEach((s,i)=>{const a=s>0?3:6;turn(b,tilt(.65),K.arms[i][0],[0,0,0],a,a+3)});
 K=joints(me_.character,b);const i=D.parts.limbs[1].sh[0]>0?1:0,M=tilt(1),wr=K.arms[i][2],dir=norm(rot(M,J.grip.f));
 K.grip={wr,f:dir,n:norm(rot(M,J.grip.n))};K.hands=K.arms.map(x=>x[2]);return K}
const pitchTo=(to,a)=>clamp(Math.atan2(to[1]-(a.character.dims.top-.12),max(.35,hypot(to[0]-a.x,to[2]-a.z))),-1.25,.45);
function disc(list,c,u,v,r,col,al,edge=al,jag=0){for(let i=0;i<12;i++){const P=j=>{const a=j/12*2*PI,q=r*(1+jag*sin(j%12*7.3));return add(add(c,u,cos(a)*q),v,sin(a)*q)};list.push(...c,...col,al,...P(i),...col,edge,...P(i+1),...col,edge)}}
const boneAt=(b,i)=>{const m=b.subarray(i*16,i*16+16);return{R:[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]],t:[m[12],m[13],m[14]]}};
// ---------- settings (tap the gun or the gear to edit)
const DEF={size:1.6,color:'#1c1d20',x:0,y:0,z:0,auto:0,rate:10},S={...DEF};
try{Object.assign(S,JSON.parse(localStorage.getItem('ghh-gun')))}catch{}
const save=()=>{try{localStorage.setItem('ghh-gun',JSON.stringify(S))}catch{}};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
// barrel tip, read from the slide mesh so the flash leaves the muzzle like a real Glock
const TIP=(()=>{const v=A.gun.slide;let z=-1e9,lo=1e9,hi=-1e9;for(let i=2;i<v.length;i+=3)z=max(z,v[i]);for(let i=1;i<v.length;i+=3)if(v[i+1]>z-3){lo=min(lo,v[i]);hi=max(hi,v[i])}return[(lo+hi)/2000,z/1000]})();
function gunFrame(J,k){const{wr,f,n}=J.grip,up=norm(cross(f,n)),side=cross(up,f),o=add(add(add(add(add(wr,f,.07*k),n,.025*k),side,S.x*k),up,S.y*k),f,S.z*k),s=k*S.size;return{o,f,up,side,k,s,muzzle:add(add(o,up,TIP[0]*s),f,TIP[1]*s)}}
// ---------- rendering
const lit=prog(`layout(location=0)in vec3 a;uniform mat4 VP;uniform vec3 O,X,Y,Z;out vec3 p;void main(){p=O+X*a.x+Y*a.y+Z*a.z;gl_Position=VP*vec4(p,1);}`,
 `in vec3 p;uniform vec3 col,eye;uniform float shine;out vec4 o;void main(){vec3 n=normalize(cross(dFdx(p),dFdy(p))),v=normalize(eye-p),l=normalize(vec3(.4,1.,.5));o=vec4(col*(.45+.75*max(dot(n,l),0.))+shine*pow(max(dot(n,normalize(l+v)),0.),30.),1);}`);
const LOOK={frame:[[.07,.07,.075],.12],slide:[[.11,.115,.125],.55],steel:[[.3,.31,.33],.8],trigger:[[.05,.05,.05],.2],mag:[[.09,.09,.1],.3],brass:[[.78,.58,.22],.9]},mesh_={};
function drawGun(cam,J,k,rack,t){const g=gunFrame(J,k),s=.001*g.s,tint=rgb(S.color);
 for(const[name,v]of Object.entries(A.gun)){let m=mesh_[name];if(!m){m=mesh_[name]={vao:gl.createVertexArray(),n:v.length/3};gl.bindVertexArray(m.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}
  let o=g.o;if(name=='slide')o=add(o,g.f,-.028*g.s*rack);
  if(name=='mag'&&t<1.4)o=add(o,g.up,-.5*g.s*(1-ease((t-.25)/1.1)));
  const col=name=='frame'||name=='mag'?tint:name=='slide'?tint.map(c=>min(1,c*1.35+.02)):LOOK[name][0];
  lit.use({VP:cam.VP,O:o,X:mul(g.side,s),Y:mul(g.up,s),Z:mul(g.f,s),col,eye:cam.eye,shine:LOOK[name][1]});gl.bindVertexArray(m.vao);gl.drawArrays(gl.TRIANGLES,0,m.n)}
 gl.bindVertexArray(null)}
// ---------- bodies: anyone in the park (or your defender) can be shot
function joints(ch,b){const D=ch.dims,{limbs}=D.parts||(D.parts=bodyParts(D)),at=(i,p)=>{const{R,t}=boneAt(b,i);return add(rot(R,p),t)};
 const J={bones:b,pelvis:at(0,[0,D.pelvis,0]),chest:at(1,[0,D.top-.12,0]),neck:at(1,[0,D.top+.06,0]),head:at(2,[0,D.head,0]),arms:[],legs:[]};
 [1,-1].forEach((s,i)=>{const L=limbs[s],a=s>0?3:6,l=s>0?9:12;J.arms[i]=[at(a,L.sh),at(a+1,L.el),at(a+2,L.wr)];(J.hands||(J.hands=[]))[i]=J.arms[i][2];J.legs[i]=[at(l,L.hip),at(l+1,L.kn),at(l+2,L.an)]});return J}
const state=a=>a.gs||(a.gs={holes:[],head:0,hits:0,twitch:0,dead:false,t:0});
const targets=()=>[...(game.mode=='mypark'?window.npcList?.()||[]:[]),...others()].filter(a=>a.gs?.shown).concat(game.mode!='mypark'&&hasDefender()&&rival.J?[rival]:[]);
// players in the court games, handed over each frame by courts.js so they can be shot too
const extras=new Set(),others=()=>{const now=performance.now();for(const p of extras)if(now-p.seen>500)extras.delete(p);return[...extras]};
window.shootable=(a,at,yaw,bones)=>{const p=a.sh||(a.sh={character:a.character,gs:null});p.x=at[0];p.z=at[2];p.yaw=yaw;p.seen=performance.now();extras.add(p);return window.npcPose(p,()=>bones)};
// rotate / move every bone rigidly about point c
function turn(b,M,c,move=[0,0,0],from=0,to=15){for(let i=from;i<to;i++){const{R,t}=boneAt(b,i),R2=mmul(M,R),t2=add(add(c,rot(M,sub(t,c))),move);b.set([...R2[0],0,...R2[1],0,...R2[2],0,...t2,1],i*16)}}
const I3=[[1,0,0],[0,1,0],[0,0,1]];
const heading=J=>Math.atan2(J.head[0]-J.pelvis[0],J.head[2]-J.pelvis[2]);
function lowest(J){return min(J.head[1]-.05,J.pelvis[1],J.chest[1],...J.arms.flat().map(p=>p[1]),...J.legs.flat().map(p=>p[1]))}
// shot from behind: the same fall, twisted round so the body goes the other way
function clip(a,B,an,t,w=B.flip?ease(B.t/.35):0){const J=retarget({character:a.character,x:B.x,z:B.z,yaw:B.yaw},an,t);if(!w)return J;
 const b=new Float32Array(J.bones);turn(b,axisAngle([0,1,0],PI*w),[B.x,0,B.z]);return joints(a.character,b)}
// move a clip so it starts where the body already is, and keep it on the ground
function settle(a,J,anchor,lying){const b=new Float32Array(J.bones);
 if(anchor){const d=anchor.dir-heading(J);turn(b,axisAngle([0,1,0],d),J.pelvis,[anchor.p[0]-J.pelvis[0],0,anchor.p[2]-J.pelvis[2]]);J=joints(a.character,b)}
 const dy=.09*a.character.dims.k-lowest(J);if(lying||dy>0)turn(b,I3,[0,0,0],[0,dy,0]);return joints(a.character,b)}
// blend two whole-body poses joint by joint, so limbs never shrink or come apart
const PARENT=[-1,0,1,1,3,4,1,6,7,0,9,10,0,12,13];
function quat(R){const[a,b,c]=R,m=(r,k)=>R[k][r],tr=a[0]+b[1]+c[2];let q;
 if(tr>0){const s=Math.sqrt(tr+1)*2;q=[(m(2,1)-m(1,2))/s,(m(0,2)-m(2,0))/s,(m(1,0)-m(0,1))/s,s/4]}
 else{const i=a[0]>b[1]&&a[0]>c[2]?0:b[1]>c[2]?1:2,j=(i+1)%3,k=(i+2)%3,s=Math.sqrt(max(1e-9,1+m(i,i)-m(j,j)-m(k,k)))*2;
  q=[0,0,0,(m(k,j)-m(j,k))/s];q[i]=s/4;q[j]=(m(j,i)+m(i,j))/s;q[k]=(m(k,i)+m(i,k))/s}
 return q}
function blend(ch,A_,B_,w){const D=ch.dims,{limbs}=D.parts||(D.parts=bodyParts(D)),l=limbs[1],r=limbs[-1];
 const piv=[[0,D.pelvis,0],[0,D.pelvis+D.waist,0],[0,D.top+.06,0],l.sh,l.el,l.wr,r.sh,r.el,r.wr,l.hip,l.kn,l.an,r.hip,r.kn,r.an],out=new Float32Array(240),done=[];
 const at=(b,i,p)=>{const{R,t}=boneAt(b,i);return add(rot(R,p),t)};
 piv.forEach((p,i)=>{const a=quat(boneAt(A_,i).R),b=quat(boneAt(B_,i).R),s=a.reduce((n,v,j)=>n+v*b[j],0)<0?-1:1,q=a.map((v,j)=>v+(b[j]*s-v)*w),h=Math.hypot(...q),R=qm(q.map(v=>v/h)),P=PARENT[i];
  const pos=P<0?mix3(at(A_,0,p),at(B_,0,p),w):add(done[P].pos,rot(done[P].R,sub(p,piv[P])));done[i]={R,pos};out.set([...R[0],0,...R[1],0,...R[2],0,...sub(pos,rot(R,p)),1],i*16)});
 return out}
// seconds each floor state lasts before he settles into the laying pose, and hits on the floor before he stays there
const LIE={tonic:8,seize:10,lay:1e9,pose:1e9},ENOUGH=10;
const setMode=(B,m,t)=>{B.from=B.last;B.mode=m;B.m0=t};
function lieJ(a,B,t){if(B.mode=='pose')return joints(a.character,window.floorPose(a,B,t));const an=A[B.mode];let J=clip(a,B,an,t%an.dur,0);const b=new Float32Array(J.bones);
 turn(b,axisAngle([0,1,0],B.fall.dir-heading(J)),J.pelvis,[B.fall.p[0]-J.pelvis[0],0,B.fall.p[2]-J.pelvis[2]]);J=joints(a.character,b);
 const dy=.09*a.character.dims.k-min(J.head[1]-.05,J.pelvis[1],J.chest[1]);if(dy>0)turn(b,I3,[0,0,0],[0,dy,0]);return joints(a.character,b)}
function deadJ(a,B){const first=B.alt?A.die:A.dying,sp=B.alt?1.9:3,d=first.dur/sp;
 if(!B.fall){const J=settle(a,clip(a,B,first,first.dur,B.flip?1:0),null,true);B.fall={p:J.pelvis,dir:heading(J)}}
 if(B.t<d)return settle(a,clip(a,B,first,B.t*sp));
 if(!B.mode){B.last=settle(a,clip(a,B,first,first.dur),null,true).bones;B.rest=window.floorPick?.(a)||null;setMode(B,B.rest?'pose':'tonic',d)}
 if(B.t-B.m0>=LIE[B.mode])setMode(B,B.rest?'pose':'lay',B.t);
 const mt=B.t-B.m0;let J=lieJ(a,B,mt);
 if(mt<.6)J=joints(a.character,blend(a.character,B.from,J.bones,ease(mt/.6)));
 B.last=J.bones;return J}
// a shot while he is on the floor: laying -> tonic -> laying seizure -> tonic ...
function floorHit(B){if(!B.mode||B.done)return;
 if(++B.down>=ENOUGH){B.done=true;const end=B.rest?'pose':'lay';if(B.mode!=end)setMode(B,end,B.t);return}
 if(B.t-B.m0>.8)setMode(B,B.mode=='tonic'?'seize':'tonic',B.t)}
// upper arm and forearm reach for the wound
// upper arm and forearm reach for the wound
function hold(a,b,w){const D=a.character.dims;let J=joints(a.character,b);const h=B_=>boneAt(b,B_),last=w.holes[w.holes.length-1];if(!last)return;
 const{R,t}=h(last.bone),p=add(add(rot(R,last.p),t),rot(R,last.n),.06),onArm=[3,4,6,7].includes(last.bone);
 let i=len(sub(p,J.arms[0][0]))<len(sub(p,J.arms[1][0]))?0:1;if(onArm)i=[3,4].includes(last.bone)?1:0;
 const[sh,el,wr]=J.arms[i],side=J.arms[i][0],o=J.arms[1-i][0],out=norm(sub(side,o));
 const[e2,w2]=ik(sh,p,D.upper,D.fore,add(mul(out,.8),[0,-.6,0])),k=i?6:3;
 turn(b,align(norm(sub(el,sh)),norm(sub(e2,sh))),sh,[0,0,0],k,k+1);
 turn(b,align(norm(sub(wr,el)),norm(sub(w2,e2))),el,sub(e2,el),k+1,k+3)}
// one sharp jolt in the part that was hit, dying out fast
function jolt(b,J,k){const e=k.amp*Math.exp(-k.t*9)*sin(min(k.t*22,PI*3));if(abs(e)<.004)return;const n=k.bone;
 if(n==2)turn(b,axisAngle(k.axis,e*.9),J.neck,[0,0,0],2,3);
 else if(n<2){turn(b,axisAngle(k.axis,e*.45),J.pelvis,[0,0,0],1,9);turn(b,axisAngle(k.axis,-e*.25),boneAt(b,2).t&&J.neck,[0,0,0],2,3)}
 else if(n<9){const i=n<6?0:1;turn(b,axisAngle(k.axis,e),J.arms[i][0],[0,0,0],n<6?3:6,n<6?6:9)}
 else{const i=n<12?0:1;turn(b,axisAngle(k.axis,e*.5),J.legs[i][0],[0,0,0],n<12?9:12,n<12?12:15)}}
function body(a,base){const B=state(a),J=B.dead?deadJ(a,B):joints(a.character,base),b=new Float32Array(J.bones);
 if(!B.dead&&B.hits){const r=rot(basis(a.yaw),[1,0,0]);turn(b,axisAngle(r,.22),J.pelvis,[0,0,0],1,9);hold(a,b,B)}
 if(B.kick)jolt(b,joints(a.character,b),B.kick);
 const out=joints(a.character,b);B.J=out;B.shown=b;return out}
window.npcPose=(a,walk)=>{if(a.gs?.dead){a.vx=a.vz=0;return body(a).bones}return body(a,walk()).bones};
function revive(a){if(a.gs?.dead){a.bones=null}a.gs=null}
// ---------- shooting
const part=(p,v,col,r,life,o={})=>G.parts.push({p:[...p],v,col,r,life,t:0,al:1,grow:0,g:6,...o});
// gun smoke: a forward puff that slows, swells and drifts up
function smoke(m,F){for(let i=0;i<9;i++){const v=.25+random()*1.5,grey=.62+random()*.25;
 part(add(m,F,random()*.08),add(mul(F,v),[rnd(.22),random()*.12,rnd(.22)]),[grey,grey,grey+.02],.025+random()*.025,.9+random()*1.3,{al:.34,soft:1,grow:.1+random()*.1,g:-.16,drag:3,smoke:1,jag:.35})}}
function thud(){if(!ac)return;const n=ac.sampleRate*.12|0,b=ac.createBuffer(1,n,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n)**3;
 const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=900;g.gain.value=1.4;s.connect(f).connect(g).connect(ac.destination);s.start(ac.currentTime+.04)}
const ui=css=>{const d=document.createElement('div');d.style.cssText='position:fixed;z-index:45;display:none;text-align:center;'+css;document.body.append(d);return d};
const aim=ui('width:90px;height:90px;margin:-45px;font:300 30px/90px system-ui;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000;pointer-events:none');aim.textContent='×';
const at={x:.5,y:.4};let drag=null;
// the X never moves: you aim by swiping the camera (right half of the screen), or hold still there to go full auto
const look={yaw:0,pitch:.1,zoom:0},turnView=(dx,dy)=>{look.pitch=clamp(look.pitch+dy*.0035,-.25,.9);
 if(game.mode=='mypark')window.parkLook?.(-dx*.006,0);else look.yaw-=dx*.006};
const camTurn=()=>game.mode=='mypark'&&window.parkYaw?window.parkYaw():look.yaw;
let swipedAt=0,holdTimer=0,autoId=null;
const stopHold=()=>{clearTimeout(holdTimer);if(autoId!=null){autoId=null;held=false}};
const canDown=canvas.onpointerdown,canMove=canvas.onpointermove,canUp=canvas.onpointerup;
canvas.onpointerdown=e=>{if(!G.on||game.mode=='menu'||e.clientX<=innerWidth/2)return canDown(e);if(drag)return;
 drag=[e.pointerId,e.clientX,e.clientY,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);
 holdTimer=setTimeout(()=>{if(G.on&&drag&&hypot(drag[1]-drag[3],drag[2]-drag[4])<16){autoId=drag[0];held=true;shoot()}},220)};
canvas.onpointermove=e=>{if(!drag||drag[0]!=e.pointerId)return canMove(e);const dx=e.clientX-drag[1],dy=e.clientY-drag[2];
 if(abs(dx)+abs(dy)>1)swipedAt=performance.now();turnView(dx,dy);drag=[e.pointerId,e.clientX,e.clientY,drag[3],drag[4]]};
canvas.onpointerup=canvas.onpointercancel=e=>{if(drag&&drag[0]==e.pointerId){drag=null;stopHold();return}canUp(e)};
// with the gun out the camera sits close over your right shoulder, closer still while you fire
window.gunOut=()=>G.on;
const courtView=cameraGoal;
cameraGoal=()=>{if(!G.on||game.mode=='menu')return courtView();const yaw=camTurn(),bx=sin(yaw),bz=cos(yaw),z=look.zoom,
 // firing moves the camera closer, further right and higher so your arms and the front of the gun show
 far=mix(3.5,2.2,z),side=mix(.5,.85,z),high=1.68+.4*z,c=cos(look.pitch),to=[me.x+bz*side,high,me.z-bx*side];
 return{eye:[to[0]+bx*far*c,max(.4,high+far*sin(look.pitch)),to[2]+bz*far*c],look:to,shift:[0,0],stiff:12}};
// aim assist: pulls the view onto whoever is near the X; any swipe overrides it
function assist(dt){if(!G.lock||!G.cam||!(held||G.shotT<.6)||performance.now()-swipedAt<180)return;
 const x=at.x*innerWidth,y=at.y*innerHeight,seen=T=>{const J=T.gs?.J||T.J;if(!J?.head||len(sub(J.chest,G.cam.eye))<len(sub([me.x,1.68,me.z],G.cam.eye))+.8)return null;const s=G.cam.project(T.gs?.dead?J.pelvis:mix3(J.chest,J.head,.3));
  return s?{T,s,d:hypot(s[0]-x,s[1]-y)+(T.gs?.dead?35:0)}:null};
 const list=targets();let best=list.includes(G.target)?seen(G.target):null;
 if(!best||best.d>120){best=null;for(const T of list){const q=seen(T);if(q&&q.d<85&&(!best||q.d<best.d))best=q}}
 G.target=best?.T;if(!best)return;const k=min(1,dt*6);const dy=(best.s[1]-y)*.3*k,p=look.pitch;turnView((best.s[0]-x)*.18*k,dy);look.pitch=clamp(look.pitch,min(p,-.12),max(p,.35))}
// what a shot at x,y will hit: first a direct hit, then the closest head, then the closest body
function pick(x,y){const cam=G.cam;let direct=null,head=null,bd=1e9,bh=55;
 for(const T of targets()){const B=state(T),J=B.J||T.J;if(!J?.head)continue;const k=T.character.dims.k,caps=[[J.head,J.head,.15,2],[J.chest,J.pelvis,.22,1],...J.arms.flatMap((a,i)=>[[a[0],a[1],.09,i?6:3],[a[1],a[2],.08,i?7:4]]),...J.legs.flatMap((l,i)=>[[l[0],l[1],.12,i?12:9],[l[1],l[2],.09,i?13:10]])];
  for(const[a,b,r,bone]of caps){for(let i=0;i<=8;i++){const p=mix3(a,b,i/8),s=cam.project(p),e=cam.project(add(p,cam.R,r*k));if(!s||!e)continue;
    const d=hypot(s[0]-x,s[1]-y)/(B.dead?1.5:1),depth=len(sub(p,cam.eye)),h={T,p,bone,r:r*k,s};
    if(d<max(12,hypot(e[0]-s[0],e[1]-s[1]))&&depth<bd){bd=depth;direct=h}
    if(bone==2&&d<bh){bh=d;head=h}}}}
 return head&&bh<22?head:direct}
const chunks=[],flat3=()=>[rnd(1),rnd(1),rnd(1)];
function burst(p,dir){const cols=[[.5,.02,.02],[.3,0,.01],[.62,.3,.24],[.1,.06,.04],[.75,.68,.55]];
 for(let i=0;i<34;i++)chunks.push({p:add(p,flat3(),.12),v:add(mul(dir,.4+random()*1.8),[rnd(3),.6+random()*2.6,rnd(3)]),ax:norm(flat3()),a:random()*6,w:rnd(22),s:.015+random()*.035,col:cols[i%5]});
 while(chunks.length>110)chunks.shift();
 for(let i=0;i<70;i++)part(p,add(mul(dir,random()*2),[rnd(2.6),rnd(2.6)+.8,rnd(2.6)]),[.45,0,.01],.008+random()*.025,.4+random()*.7,{stain:i%6==0});
 for(let i=0;i<10;i++)part(p,add(mul(dir,random()),[rnd(.8),rnd(.8),rnd(.8)]),[.4,.01,.02],.06,.6,{al:.6,soft:1,grow:.45,g:.5})}
let tet;
function drawChunks(cam){if(!tet){const a=[1,1,1],b=[-1,-1,1],c=[-1,1,-1],d=[1,-1,-1];tet=gl.createVertexArray();gl.bindVertexArray(tet);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([a,b,c,a,d,b,a,c,d,b,d,c].flat()),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)}
 for(const c of chunks){const M=axisAngle(c.ax,c.a);lit.use({VP:cam.VP,O:c.p,X:mul(M[0],c.s),Y:mul(M[1],c.s*.6),Z:mul(M[2],c.s*.8),col:c.col,eye:cam.eye,shine:.5});gl.bindVertexArray(tet);gl.drawArrays(gl.TRIANGLES,0,12)}
 gl.bindVertexArray(null)}
function aimPoint(x,y){const cam=G.cam,h=pick(x,y);if(h)return h.p;
 const ry=1-2*y/innerHeight,rx=2*x/innerWidth-1,as=innerWidth/innerHeight,v=norm(add(add(cam.F,cam.R,(rx-cam.shift[0])*cam.tn*as),cam.U,(ry-cam.shift[1])*cam.tn));
 return add(cam.eye,v,v[1]<-.02?min(30,(.05-cam.eye[1])/v[1]):20)}
// the gun rides the right hand while a shot or celebration is still playing
function addGrip(J){if(!J||J.grip)return;const D=me.character.dims,{limbs}=D.parts||(D.parts=bodyParts(D)),i=limbs[1].sh[0]>0?1:0,[,el,wr]=J.arms[i],f=norm(sub(wr,el));let n=cross([0,1,0],f);if(len(n)<.1)n=[1,0,0];J.grip={wr,f,n:norm(n)}}
const animating=()=>!!((game.shot&&game.shot.u<1)||(game.drive&&game.drive.u<1)||game.celebrate||window.flipping?.()||game.phase=='pass'||(game.phase=='flight'&&game.ball.age<3)||rival.rag||rival.ankle||me.ankle);
function shoot(x,y){if(G.busy||!G.on||G.t<READY||me.gs?.dead||G.shotT<(autoId!=null?1/max(13,S.rate):S.auto?1/S.rate:.18)-1e-3||!G.cam)return;
 const cam=G.cam;if(x==null){x=at.x*innerWidth;y=at.y*innerHeight}const hit=pick(x,y);
 let to=hit&&hit.p;
 if(!to){const ry=1-2*y/innerHeight,rx=2*x/innerWidth-1,as=innerWidth/innerHeight;to=add(cam.eye,norm(add(add(cam.F,cam.R,(rx-cam.shift[0])*cam.tn*as),cam.U,(ry-cam.shift[1])*cam.tn)),20)}
 me.yaw=Math.atan2(to[0]-me.x,to[2]-me.z);G.low=G.calm=0;G.aim=to;G.pitch=pitchTo(to,me);G.shotT=0;play('shot');me.J=holdPose(me,G.legs);
 const g=gunFrame(me.J,me.character.dims.k),m=g.muzzle,F=g.f;
 smoke(m,F);G.flashAt=performance.now();
 part(add(g.o,g.up,.05),add(mul(g.side,-1.6),[0,1.6,0]),[.85,.65,.25],.01,.9);
 const T=hit?.T;
 if(fighting||window.v1v1?.())window.net.send({t:'r',d:{gun:{shot:{m,F}}}});
 if(!hit)return;thud();
 const J=state(T).J||T.J,n=norm(sub(cam.eye,hit.p)),asp=innerWidth/innerHeight,
  ray=norm(add(add(cam.F,cam.R,(2*x/innerWidth-1-cam.shift[0])*cam.tn*asp),cam.U,(1-2*y/innerHeight-cam.shift[1])*cam.tn));
 let lat=sub(add(cam.eye,ray,len(sub(hit.p,cam.eye))),hit.p);lat=add(lat,n,-dot(lat,n));if(hit.bone==2)lat=add(add(lat,cam.R,rnd(.09)),cam.U,rnd(.09));
 const off=min(len(lat),hit.r*.6);if(len(lat)>1e-4)lat=mul(norm(lat),off);
 const surf=add(add(hit.p,lat),n,Math.sqrt(hit.r*hit.r-off*off)*.95),{R,t}=boneAt(J.bones,hit.bone),Ri=transpose(R);
 const w={bone:hit.bone,p:rot(Ri,sub(surf,t)),n:rot(Ri,n),r:.022+random()*.008,dir:norm([hit.p[0]-me.x,0,hit.p[2]-me.z])};
 if(window.v1v1?.())window.net.send({t:'r',d:{gun:{hit:w}}});
 wound(T,w)}
function wound(T,w){const B=state(T),J=B.J||T.J,{bone,dir}=w,{R,t}=boneAt(J.bones,bone),surf=add(rot(R,w.p),t),n=norm(rot(R,w.n));
 B.holes.push({bone,p:w.p,n:w.n,r:w.r});if(B.holes.length>40)B.holes.shift();
 for(let i=0;i<100;i++){const back=i<55?-1:1;part(surf,add(mul(n,back*(.5+random()*2.6)),[rnd(1.8),random()*2.1,rnd(1.8)]),[.4+random()*.2,0,.01],.008+random()*.024,.45+random()*.8,{stain:i%7==0})}
 for(let i=0;i<8;i++)part(surf,add(mul(n,rnd(1.2)),[rnd(.6),rnd(.6),rnd(.6)]),[.45,.01,.02],.05,.55,{al:.65,soft:1,grow:.5,g:.6,drag:3})
 const amp=B.dead?(B.done?.15:.4):1;B.kick={t:0,amp,bone,axis:norm(cross([0,1,0],dir))};B.hits++;B.since=0;
 const p=J.pelvis,pool=()=>G.stains.push({p:[p[0]+rnd(.8),.012+random()*.004,p[2]+rnd(.8)],r:.14+random()*.26});
 if(bone==2&&++B.head==3){burst(J.head,dir);B.spurt=3}
 if(B.dead){pool();floorHit(B)}else if(bone==2||B.hits>=4){const fwd=[sin(T.yaw),0,cos(T.yaw)];Object.assign(B,{dead:true,t:bone==2?.3:0,fall:null,mode:null,done:false,down:0,alt:random()<.5,flip:dot(fwd,dir)>0,x:T.x,z:T.z,yaw:T.yaw});for(let i=0;i<5;i++)pool()}
 G.stains=G.stains.slice(-220)}
// wounded and still up: limp away from you
function flee(T,dt){const away=Math.atan2(T.x-me.x,T.z-me.z),walk=game.mode=='mypark';
 for(const o of[0,.8,-.8,1.6,-1.6,2.5,-2.5]){const dx=sin(away+o),dz=cos(away+o),x=T.x+dx,z=T.z+dz;
  if(walk){if(window.walkable?.(x,z)){T.goal=[T.x+dx*3,T.z+dz*3];return}}
  else if(abs(x)<7&&z>-5&&z<5.2){T.vx=dx*.7;T.vz=dz*.7;T.x+=T.vx*dt;T.z+=T.vz*dt;T.yaw=away+o;return}}
 T.vx=T.vz=0}
function drawFx(cam){const solid=[],glow=[];
 for(const s of G.stains)disc(solid,s.p,[1,0,0],[0,0,1],s.r,[.28,0,.01],.85,.6,.35);
 for(const T of targets()){const B=T.gs;if(!B?.J)continue;
  for(const h of B.holes){const{R,t}=boneAt(B.J.bones,h.bone),p=add(rot(R,h.p),t),n=norm(rot(R,h.n)),u=norm(cross(n,[0,1,.01])),v=cross(n,u),r=h.r;
   // stain, torn rim, then a black pit set back inside it
   disc(solid,p,u,v,r*2.3,[.33,0,.01],.9,0,.45);disc(solid,add(p,n,.004),u,v,r*1.35,[.55,.08,.06],1,1,.35);disc(solid,add(p,n,.007),u,v,r*.95,[.2,0,0],1,1,.2);disc(solid,add(add(p,n,.01),v,r*.1),u,v,r*.68,[0,0,0],1,1,.12);
   disc(solid,add(p,[0,-r*2.5,0]),u,mul(v,2.6),r*.4,[.38,0,.01],.85,.5)}
  }
 const fog=[];
 for(const p of G.parts){const a=1-p.t/p.life;disc(p.glow?glow:p.smoke?fog:solid,p.p,cam.R,cam.U,p.r+p.grow*p.t,p.col,a*p.al,p.soft?0:a*p.al,p.jag||0)}
 if(performance.now()-G.flashAt<60&&me.J?.grip){const g=gunFrame(me.J,me.character.dims.k),m=g.muzzle,F=g.f;
  for(let i=0;i<7;i++)disc(glow,add(m,F,i*.026),cam.R,cam.U,.065-i*.006,i<3?[1,.95,.7]:[1,.5,.08],1,0,.6)}
 drawStrips(cam,solid,gl.TRIANGLES,false);drawStrips(cam,fog,gl.TRIANGLES,false);drawStrips(cam,glow,gl.TRIANGLES,true);drawChunks(cam)}
// ---------- buttons and gun editor
const button=(text,css,fn)=>{const b=document.createElement('button');b.innerHTML=text;b.style.cssText='position:fixed;z-index:50;border-radius:50%;border:2px solid #fff8;background:#111c;color:#fff;font:700 13px sans-serif;touch-action:none;display:none;'+css;b.onpointerdown=e=>{e.preventDefault();e.stopPropagation();fn()};document.body.append(b);return b};
const toggle=button('<svg width="30" height="30" viewBox="0 0 24 24" fill="#fff"><path d="M2 6h20v5h-7l-1 2h-2l1 5-5 1-2-8H3z"/></svg>','right:12px;top:42%;width:54px;height:54px',async()=>{
 if(G.on){G.on=false;stopHold();drag=null;held=false;panel.hidden=true;toggle.style.background='#111c';G.lock=false;paintLock();if(game.mode!='mypark'&&!window.v1v1?.()){if(G.pending){G.pending=false;oldEnd()}else if(G.floor&&!animating()&&game.phase=='dribble'){game.ball=createBall();game.handler.reset(1);game.shot=game.drive=null}}G.floor=null;if(G.swapped){swapRoles();G.swapped=false}return}
 if(me.gs?.dead)return;await loadSound();if(!window.v1v1?.()&&typeof cpu!='undefined'&&cpu){swapRoles();G.swapped=true}
 G.on=true;G.lock=true;paintLock();drag=null;look.yaw=game.mode=='mypark'&&window.parkYaw?window.parkYaw():Math.atan2(me.x-rival.x,me.z-rival.z);look.pitch=.1;G.low=G.calm=0;G.floor=null;G.pending=false;G.t=0;G.shotT=9;toggle.style.background='#b22c';input.shoot=input.dunk=false;play('mag')});
let held=false;
const lock=button('AIM<br>ASSIST','right:140px;bottom:70px;width:68px;height:68px',()=>{G.lock=!G.lock;G.target=null;paintLock()});
function paintLock(){lock.style.background=G.lock?'#c80':'#111c'}
const fire=button('FIRE','right:10px;bottom:48px;width:118px;height:118px;font-size:26px;background:#a11d',()=>{held=true;shoot()});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(autoId==null)held=false});
const gear=button('⚙','right:74px;top:calc(42% + 6px);width:40px;height:40px;font-size:20px',()=>panel.hidden=!panel.hidden);
const panel=document.createElement('div');panel.hidden=true;panel.style.cssText='position:fixed;z-index:60;left:10px;right:10px;bottom:10px;padding:12px;border-radius:14px;background:#111e;color:#fff;font:600 13px system-ui';document.body.append(panel);
function editor(){const row=(n,k,a,b,s)=>`<label style="display:flex;gap:8px;margin:5px 0">${n}<input data-k="${k}" type="range" min="${a}" max="${b}" step="${s}" value="${S[k]}" style="flex:1"></label>`;
 panel.innerHTML=row('Size','size',.8,3,.1)+row('Left / right','x',-.15,.15,.005)+row('Up / down','y',-.15,.15,.005)+row('Back / forward','z',-.15,.15,.005)+row('Auto speed','rate',3,15,1)+`<label>Color <input data-k="color" type="color" value="${S.color}"></label> <button data-b="auto">${S.auto?'Switch: FULL AUTO':'Switch: SEMI'}</button> <button data-b="reset">Reset</button> <button data-b="close">Done</button>`;
 panel.oninput=e=>{const k=e.target.dataset.k;if(k){S[k]=k=='color'?e.target.value:+e.target.value;save()}};
 panel.onclick=e=>{const b=e.target.dataset.b;if(!b)return;if(b=='close')return panel.hidden=true;if(b=='auto')S.auto^=1;else Object.assign(S,DEF);save();editor()}}
editor();
let down=null;addEventListener('pointerdown',e=>{if(e.target===canvas)down=[e.clientX,e.clientY]},true);
addEventListener('pointerup',e=>{if(down&&G.on&&e.target===canvas&&hypot(e.clientX-down[0],e.clientY-down[1])<10){
 const s=me.J?.grip&&G.cam.project(gunFrame(me.J,me.character.dims.k).o);const near=p=>{const q=p&&G.cam.project(p);return q&&hypot(q[0]-e.clientX,q[1]-e.clientY)<45},onBody=targets().some(a=>{const J=a.gs?.J||a.J;return J&&(near(J.head)||near(J.chest)||near(J.pelvis))});
 if(!onBody&&s&&hypot(s[0]-e.clientX,s[1]-e.clientY)<20*S.size)panel.hidden=false;else shoot(e.clientX,e.clientY)}down=null},true);
// ---------- online 1v1
let foe=null,fighting=false,flipped=false,sentAt=0;
const foeLive=()=>foe&&performance.now()-foe.at<1500;
const tellGun=d=>window.net.send({t:'r',d:{gun:d}});
const packState=()=>({on:G.on,down:!!me.gs?.dead,x:+me.x.toFixed(2),z:+me.z.toFixed(2),yaw:+me.yaw.toFixed(2),rack:G.rack||0,
 b:Array.from(me.J.bones,v=>+v.toFixed(3)),grip:G.on&&me.J.grip?{wr:me.J.grip.wr,f:me.J.grip.f,n:me.J.grip.n}:null});
const relay=window.on1v1;
window.on1v1=d=>{if(!d?.gun)return relay(d);const v=window.duel1v1?.(),g=d.gun;if(!v)return;
 if(g.hit){const a=v.mine;if(a.J){a.J=joints(a.character,a.J.bones);state(a).J=a.J;wound(a,g.hit);thud()}}
 else if(g.shot){const{m,F}=g.shot;play('shot');for(let i=0;i<7;i++)part(add(m,F,i*.026),[0,0,0],i<3?[1,.95,.7]:[1,.5,.08],.065-i*.006,.07,{glow:1,jag:.6,g:0})}
 else foe={...g,at:performance.now()}};
function endDuel(){fighting=false;foe=null;revive(me);revive(rival);game.ball=createBall();game.handler.reset(1);game.shot=game.drive=null;G.floor=null;if(flipped){swapRoles();flipped=false}}
function duel(v,dt){
 const want=G.on||me.gs?.dead||rival.gs?.dead&&foeLive()&&foe.down||v.mine.gs?.dead||foeLive()&&(foe.on||foe.down);
 if(!want){if(fighting){if(v.mine.J)tellGun(packState());endDuel()}return false}
 if(!v.mine.J||!v.theirs.J)return false;
 if(me!==v.mine){swapRoles();flipped=!flipped}
 if(!fighting){fighting=true;input.shoot=input.dunk=false;input.queue=null;me.ankle=me.rag=rival.ankle=rival.rag=null;game.shot=game.drive=null;game.phase='dribble';
  me.J=joints(me.character,me.J.bones);rival.J=joints(rival.character,rival.J.bones)}
 const B=me.gs;
 if(B?.dead){G.on=G.lock=held=false;toggle.style.background='#111c';me.x=B.x;me.z=B.z;me.vx=me.vz=0;me.J=body(me)}
 else{const back=[sin(look.yaw),0,cos(look.yaw)],mv=add(mul(back,input.y),[back[2]*input.x,0,-back[0]*input.x]),sp=min(1,hypot(input.x,input.y))*gunSpeed();
  me.vx=mv[0]*sp;me.vz=mv[2]*sp;me.x=clamp(me.x+me.vx*dt,-7,7);me.z=clamp(me.z+me.vz*dt,-5,5.2);
  me.phase=me.phase||0;const moving=hypot(me.vx,me.vz)>.25;
  if(G.on){assist(dt);steer(dt);me.J=gunPose(dt,moving);if(held&&(S.auto||autoId!=null))shoot()}
  else{if(!moving)me.yaw=Math.atan2(rival.x-me.x,rival.z-me.z);const walk=window.parkPose(me,dt);me.J=B?body(me,walk):joints(me.character,walk)}}
 if(foeLive()){rival.x=foe.x;rival.z=foe.z;rival.yaw=foe.yaw;rival.vx=rival.vz=0;rival.J=joints(rival.character,Float32Array.from(foe.b));
  if(rival.gs){rival.gs.J=rival.J;if(rival.gs.dead&&!foe.down&&rival.gs.since>1)revive(rival)}}
 game.ball.p=[0,-60,0];fx.step(dt);
 if(performance.now()-sentAt>45){sentAt=performance.now();tellGun(packState())}
 return true}
// ---------- low ready: gun points at the floor until you aim or fire
function carry(a,bones){const D=a.character.dims,b=new Float32Array(bones),{limbs}=D.parts||(D.parts=bodyParts(D)),i=limbs[1].sh[0]>0?1:0,k=i?6:3;
 let J=joints(a.character,b);const f=rot(basis(a.yaw),[0,0,1]),out=norm(sub(J.arms[i][0],J.arms[1-i][0])),way=(down,fwd,side)=>norm(add(add([0,-down,0],f,fwd),out,side));
 let[sh,el,wr]=J.arms[i];turn(b,align(norm(sub(el,sh)),way(1,.1,.22)),sh,[0,0,0],k,k+3);J=joints(a.character,b);
 [sh,el,wr]=J.arms[i];turn(b,align(norm(sub(wr,el)),way(.8,.6,.06)),el,[0,0,0],k+1,k+3);J=joints(a.character,b);
 const dir=norm(add([0,-1,0],f,.45)),up=norm(add(f,[0,.45,0]));J.grip={wr:J.arms[i][2],f:dir,n:norm(cross(up,dir))};return J}
function gunPose(dt,moving,phase){
 // backing away while aiming or shooting: keep facing the target and step backwards
 const aiming=drag||held||G.shotT<1,back=moving&&aiming&&me.vx*sin(me.yaw)+me.vz*cos(me.yaw)<-.15;
 if(phase!=null)me.phase=phase; // legs are rebuilt here, facing the same way as the torso
 me.backpedal=back;const walk=window.parkPose(me,dt);me.backpedal=false;
 G.calm=held||G.shotT<.35||G.t<READY?0:G.calm+dt;
 G.low+=((G.calm>0?1:0)-G.low)*min(1,dt*(G.calm?10:25));
 G.legs=moving?{bones:walk}:null;const up=holdPose(me,G.legs);if(G.low<.01)return up;
 const down=carry(me,walk);if(G.low>.99)return down;
 const J=joints(me.character,blend(me.character,up.bones,down.bones,G.low)),m=(p,q)=>mix3(p,q,G.low);
 J.grip={wr:J.arms[me.character.dims.parts.limbs[1].sh[0]>0?1:0][2],f:norm(m(up.grip.f,down.grip.f)),n:norm(m(up.grip.n,down.grip.n))};return J}
// run with the gun down, slow to a walk while aiming
const gunSpeed=()=>G.low>.5?4.4:2.4;
// turn and tilt toward the crosshair
function steer(dt){if(G.low>.5){if(game.mode!='mypark'&&hypot(me.vx,me.vz)>.25)me.yaw=Math.atan2(me.vx,me.vz);return}if(!G.cam)return;const to=aimPoint(at.x*innerWidth,at.y*innerHeight);G.aim=to;me.yaw=Math.atan2(to[0]-me.x,to[2]-me.z);G.pitch+=(pitchTo(to,me)-G.pitch)*min(1,dt*12)}
function crosshair(){if(!G.on)return;const x=at.x*innerWidth,y=at.y*innerHeight,h=G.cam&&pick(x,y);aim.style.left=x+'px';aim.style.top=y+'px';aim.style.color=h?'#f33':'#fff'}
// ---------- hooks
const oldUpdate=update,oldEnd=endPossession,oldDraw=fx.draw,oldStart=startMode,oldMenu=enterMenu;
const off=()=>{stopHold();extras.clear();drag=null;G.on=G.lock=G.pending=G.busy=fighting=flipped=false;foe=null;G.pitch=0;G.floor=null;paintLock();G.swapped=false;held=false;panel.hidden=true;toggle.style.background='#111c';revive(rival)};
startMode=m=>{off();revive(me);chunks.length=0;oldStart(m)};enterMenu=()=>{off();G.stains=[];oldMenu()};
endPossession=(...a)=>{if(!rival.gs?.dead){if(window.v1v1?.())return oldEnd(...a);if(G.on&&game.mode!='mypark'){G.pending=true;return}return oldEnd(...a)}G.floor=null;game.phase='dribble';game.shot=game.drive=null;game.ball=createBall();game.handler.reset(1)};
update=dt=>{
 const live=game.mode!='menu',walk=game.mode=='mypark';toggle.style.display=live?'block':'none';
 lock.style.display=fire.style.display=gear.style.display=aim.style.display=live&&G.on?'block':'none';
 look.zoom+=((G.on&&(held||G.shotT<.8)?1:0)-look.zoom)*min(1,dt*8);
 $('pad').style.visibility=G.on?'hidden':'';
 if(!live)return oldUpdate(dt);
 G.t+=dt;G.shotT+=dt;const online=window.duel1v1?.();
 for(const a of new Set([me,rival,...(window.npcList?.()||[]),...others()])){const B=a.gs;if(!B)continue;if(B.kick)B.kick.t+=dt;B.since=(B.since||0)+dt;if(B.dead){B.t+=dt;if(B.since>(online?25:60)){revive(a);continue}}else if(B.since>30){revive(a);continue}
  if(B.spurt>0&&B.J){B.spurt-=dt;const n=B.J.neck,u=norm(sub(n,B.J.chest));if(random()<.35*B.spurt/3)part(n,add(mul(u,1+random()),[rnd(.4),.3,rnd(.4)]),[.45,0,.01],.014,.7,{stain:random()<.2})}}
 if(online&&duel(online,dt)){G.busy=false;crosshair();effects(dt);return}
 G.busy=G.on&&!walk&&!online&&animating();
 const phase0=me.phase||0;
 if(G.on&&!walk&&!online&&!G.busy){input.shoot=input.dunk=false;input.queue=null;game.clock+=dt;
  const back=[sin(look.yaw),0,cos(look.yaw)],mv=add(mul(back,input.y),[back[2]*input.x,0,-back[0]*input.x]),sp=min(1,hypot(input.x,input.y))*gunSpeed();
  me.vx=mv[0]*sp;me.vz=mv[2]*sp;me.x+=me.vx*dt;me.z+=me.vz*dt;
  // the ball waits on the floor (a shot that already left keeps bouncing there)
  if(game.phase=='flight')stepBall(game.ball,dt,[]);else game.ball.p=G.floor||(G.floor=[me.x+.6,BR,me.z+.2]);
  fx.step(dt);net.step(dt,game.ball)}
 else{if(G.on&&!walk&&!online){input.shoot=input.dunk=false;input.queue=null;G.floor=null}
  const c=typeof clock!='undefined'?clock:null,d=rival.gs?.dead;if(d)game.freeze=1;oldUpdate(dt);if(c!=null&&d)clock=c}
 if(G.on&&!online){
  if(G.busy){addGrip(me.J);G.rack=0}
  else{assist(dt);steer(dt);
   const moving=hypot(me.vx,me.vz)>.25;me.phase=me.phase||0;
   input.shoot=false;me.J=gunPose(dt,moving,phase0);if(walk)game.ball.p=[0,-60,0];
   if(held&&(S.auto||autoId!=null))shoot()}
  crosshair()}
 // your defender: once down he stays exactly where he fell
 if(walk){for(const T of targets())if(T.gs?.hits&&!T.gs.dead)flee(T,dt)}
 else if(!online&&hasDefender()&&rival.J&&(G.on||rival.gs)){const B=state(rival);if(B.dead){rival.x=B.x;rival.z=B.z;rival.vx=rival.vz=0;rival.J=body(rival)}
  else{let base=rival.J.bones;if(G.on&&!rival.rag&&!rival.ankle){if(B.hits)flee(rival,dt);else{rival.vx=rival.vz=0;rival.yaw=Math.atan2(me.x-rival.x,me.z-rival.z)}rival.phase=rival.phase||0;base=window.parkPose(rival,dt)}rival.J=body(rival,base)}}
 effects(dt)};
function effects(dt){
 for(const c of chunks){if(c.p[1]>c.s*.5){c.v[1]-=8*dt;c.p=add(c.p,c.v,dt);c.a+=c.w*dt}else if(!c.down){c.down=1;c.p[1]=c.s*.4;G.stains.push({p:[c.p[0],.012+random()*.004,c.p[2]],r:c.s*1.6})}}
 if(G.parts.length>1100)G.parts.splice(0,G.parts.length-1100);
 for(const p of G.parts){p.t+=dt;if(p.drag){const f=Math.exp(-p.drag*dt);p.v=[p.v[0]*f,p.v[1]*f,p.v[2]*f]}p.v[1]-=p.g*dt;p.p=add(p.p,p.v,dt);if(p.p[1]<.015&&p.g>0){p.p[1]=.015;p.v=[0,0,0];if(p.stain){p.stain=0;G.stains.push({p:[p.p[0],.012+random()*.004,p.p[2]],r:p.chunk?.06:.035});G.stains=G.stains.slice(-220)}}}
 G.parts=G.parts.filter(p=>p.t<p.life)};
fx.draw=function(cam){G.cam=cam;oldDraw.call(fx,cam);if(game.mode=='menu')return;
 const k=a=>a.character.dims.k;if(G.on&&me.J&&me.J.grip)drawGun(cam,me.J,k(me),G.rack,G.t);
 if(fighting&&foe?.on&&foe.grip&&window.v1v1?.())drawGun(cam,{grip:foe.grip},k(rival),foe.rack,9);drawFx(cam)};
})();

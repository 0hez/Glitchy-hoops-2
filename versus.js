'use strict';
// Downloaded characters on the game's own skeleton, CPU offence, and player select.
// No animation code is changed: every move is the same one the coded player uses.
const CHARS={ch01:'Ace',ch16:'Doc',ch17:'Foreman',parasite:'Parasite',ch02:'Sunny',ch23:'Blazer',ch32:'Jumpsuit',copzombie:'Cop Zombie',survivor:'Survivor',yaku:'Yaku'};
let tintFor={},crackFor=0; // crackFor: Level 5 wears the top color as cracked tattoos on skin
// Which part each vertex belongs to (0 skin, 1 top, 2 pants, 3 shoes, 4 hair, 6 never tinted).
// Each separate piece of the mesh gets one part, so color covers the whole garment with clean edges.
// Pieces that span torso and legs (jumpsuits, one-piece bodies) are marked 5 and split at the waist in the shader.
function tagParts(v,ix,img,J,skinRef){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,256,256);const px=x.getImageData(0,0,256,256).data;
 const n=v.length/8,part=new Uint8Array(n),lum=new Float32Array(n),q=new Float32Array(n*3),eff=new Uint8Array(n),wrap=t=>((t%1)+1)%1*255|0;
 const col=i=>{const o=(wrap(v[i*8+4])*256+wrap(v[i*8+3]))*4;return[px[o],px[o+1],px[o+2]]},bone=i=>v[i*8+7]>=.5?v[i*8+5]:v[i*8+6];
 if(!skinRef.c){const h=[];for(let i=0;i<n;i++)if(bone(i)==5||bone(i)==8)h.push(col(i));if(h.length)skinRef.c=[0,1,2].map(k=>h.map(a=>a[k]).sort((a,b)=>a-b)[h.length>>1])}
 // weld seams, then group connected triangles
 const seen=new Map(),up=new Int32Array(n),weld=new Int32Array(n);for(let i=0;i<n;i++){up[i]=i;const k=[0,1,2].map(j=>Math.round(v[i*8+j]*100)).join();if(!seen.has(k))seen.set(k,i);weld[i]=seen.get(k)}
 const find=a=>{while(up[a]!=a)a=up[a]=up[up[a]];return a};for(let t=0;t<ix.length;t+=3){const a=find(weld[ix[t]]);up[find(weld[ix[t+1]])]=a;up[find(weld[ix[t+2]])]=a}
 const pieces=new Map();let allHead=true;
 for(let i=0;i<n;i++){const r=find(weld[i]),a=col(i),s=skinRef.c,b=bone(i),y=v[i*8+1];lum[i]=(a[0]*.3+a[1]*.6+a[2]*.1)/255;if(b!=2)allHead=false;
  if(!pieces.has(r))pieces.set(r,[]);pieces.get(r).push({i,b,y,skin:!!s&&Math.hypot(a[0]-s[0],a[1]-s[1],a[2]-s[2])<42});
  q.set([y-(J.RightFoot[1]+6),y-(J.Hips[1]+8),b==2||b==5||b==8?1:0],i*3)}
 for(const list of pieces.values()){const m=list.length,frac=(...b)=>list.filter(e=>b.includes(e.b)).length/m,ys=list.map(e=>e.y).sort((a,b)=>a-b),skin=list.filter(e=>e.skin).length/m,head=J.Head[1];
  const p=allHead?4:frac(11,14)>.6&&ys[m-1]<J.RightFoot[1]+25?3:frac(5,8)>.6||skin>.75?0:
   frac(2)>.6?(ys[0]>head+5?4:m>=1000&&ys[0]<head-5?0:m>=600&&skin<.05?4:6):
   ys[0]>head-16&&skin>.25?0:frac(9,10,12,13)>.15&&frac(1,3,4,6,7)>.15||ys[0]<J.Hips[1]*.6&&ys[m-1]>J.Hips[1]+30?5:ys[m>>1]<J.Hips[1]+8?2:1;
  for(const e of list){part[e.i]=p;eff[e.i]=p!=5?p:q[e.i*3+2]?0:q[e.i*3]<0?3:q[e.i*3+1]<0?2:1}}
 return{part,lum,q,eff}}
const BN=['Hips','Spine2','Head','RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand','RightUpLeg','RightLeg','RightFoot','LeftUpLeg','LeftLeg','LeftFoot'];
const mProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;layout(location=2)in vec2 t;layout(location=3)in vec3 sk;layout(location=4)in float rg;layout(location=5)in vec3 qq;flat out int r;out vec3 s;out vec3 rest;
uniform mat4 VP,bones[15];out vec3 p,n;out vec2 uv;
void main(){mat4 m=bones[int(sk.x)]*sk.z+bones[int(sk.y)]*(1.-sk.z);p=(m*vec4(a,1)).xyz;n=mat3(m)*nn;uv=t;r=int(rg+.5);s=qq;rest=a;gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n;in vec2 uv;out vec4 o;uniform sampler2D map;flat in int r;in vec3 s;uniform vec4 tint[5];uniform float avg[5];uniform float crack;uniform vec3 skinCol;in vec3 rest;
vec3 h3(vec3 q){q=vec3(dot(q,vec3(127.1,311.7,74.7)),dot(q,vec3(269.5,183.3,246.1)),dot(q,vec3(113.5,271.9,124.6)));return fract(sin(q)*43758.5453);}
// distance to the nearest cell border in a jittered 3D grid: thin branching crack lines
float cracks(vec3 q){vec3 i=floor(q),f=fract(q);float a=8.,b=8.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);float d=length(g+h3(i+g)-f);if(d<a){b=a;a=d;}else b=min(b,d);}return 1.-smoothstep(.04,.11,b-a);}
void main(){vec4 c=texture(map,uv);if(c.a<.4)discard;int k=r;if(r==5)k=s.z>.5?0:s.x<0.?3:s.y<0.?2:1;if(k<5&&tint[k].a>.5){float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=tint[k].rgb*clamp(l/max(avg[k],.08),.6,1.4);}
if(k==1&&crack>.5){vec3 skin=tint[0].a>.5?tint[0].rgb:skinCol;vec3 q=rest*15.+.22*sin(rest.yzx*55.);c.rgb=mix(skin,c.rgb,cracks(q)*.92);}vec3 N=normalize(n);if(dot(N,eye-p)<0.)N=-N;o=vec4(shade(c.rgb,N,p,.7,.025),0);}`);
const models={};
function loadModel(id){if(models[id])return;const M=models[id]={ready:false};
 fetch(`${id}.bin`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(async buf=>{
  const n=new DataView(buf).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;
  M.joints=meta.joints;M.groups=[];const skinRef={},sum=[0,0,0,0,0],cnt=[0,0,0,0,0];
  for(const g of meta.groups){const v=new Float32Array(buf,o,g.v*8);o+=g.v*32;const ix=new Uint32Array(buf,o,g.i);o+=g.i*4;
   const img=new Image();img.src=g.tex;await img.decode();
   gl.activeTexture(gl.TEXTURE6);const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);
   const tag=tagParts(v,ix,img,meta.joints,skinRef);tag.eff.forEach((p,i)=>{if(p<5){sum[p]+=tag.lum[i];cnt[p]++}});
   M.groups.push({v,ix,tx,part:tag.part,q:tag.q})}
  M.avg=new Float32Array(sum.map((s,i)=>s/(cnt[i]||1)));
  M.skin=(skinRef.c||[140,92,66]).map(x=>x/255);
  M.ready=true}).catch(e=>{delete models[id];console.error('model '+id,e)})}
// move every vertex from the downloaded T-pose onto this player's joints and proportions
function fitModel(M,D){const{limbs:L}=bodyParts(D),J=M.joints,P=D.pelvis,ky=(D.top+.06-P)/(J.Head[1]-J.Hips[1]);
 const kx=D.shoulderX/Math.abs(J.LeftArm[0]-J.Hips[0]),R=L[1],Lf=L[-1];
 const T=[0,0,[0,D.top+.06,0],R.sh,R.el,R.wr,Lf.sh,Lf.el,Lf.wr,R.hip,R.kn,R.an,Lf.hip,Lf.kn,Lf.an];
 const fit=BN.map((name,i)=>{
  if(i<2)return v=>[(v[0]-J.Hips[0])*kx,P+(v[1]-J.Hips[1])*ky,(v[2]-J.Hips[2])*ky];
  const S=J[name],t=T[i],end=(i>=3&&i<=8)?((i%3)==2?i-1:i):(i>=9&&(i%3)!=2)?i:0;
  if(!end)return v=>add(t,sub(v,S),ky);
  const hand=i==5||i==8,a=J[BN[end]],b=J[BN[end+1]],src=norm(sub(b,a)),dst=norm(sub(T[end+1],T[end])),along=len(sub(T[end+1],T[end]))/len(sub(b,a));
  const c=cross(src,dst),q=[c[0],c[1],c[2],1+dot(src,dst)],l=Math.hypot(...q),Q=q.map(x=>x/l);
  return v=>{const d=sub(v,S),h=dot(d,src);return add(t,akRot(Q,add(mul(d,ky),src,hand?0:h*(along-ky))))}});
 for(const g of M.groups){const src=g.v,n=src.length/8,out=new Float32Array(n*15),N=new Float32Array(n*3);
  for(let i=0;i<n;i++){const o=i*8,v=[src[o],src[o+1],src[o+2]],a=src[o+5],b=src[o+6],w=src[o+7];
   out.set(add(mul(fit[a](v),w),fit[b](v),1-w),i*15);out.set([src[o+3],src[o+4],a,b,w,g.part[i],g.q[i*3],g.q[i*3+1],g.q[i*3+2]],i*15+6)}
  const at=i=>[out[i*15],out[i*15+1],out[i*15+2]];
  for(let t=0;t<g.ix.length;t+=3){const i=[g.ix[t],g.ix[t+1],g.ix[t+2]],f=cross(sub(at(i[1]),at(i[0])),sub(at(i[2]),at(i[0])));for(const k of i)for(let j=0;j<3;j++)N[k*3+j]+=f[j]}
  for(let i=0;i<n;i++)out.set(norm([N[i*3],N[i*3+1],N[i*3+2]]),i*15+3);
  g.out=out}}
function skinModel(c){const orig=c.draw.bind(c);let key='',vaos=[];
 c.draw=(cam,bones,tint)=>{const M=models[c.model];if(!M||!M.ready)return orig(cam,bones,tint);
  const k=c.model+JSON.stringify([c.dims.k,c.dims.w,c.dims.sw]);
  if(k!==key){key=k;fitModel(M,c.dims);vaos=M.groups.map(g=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,g.out,gl.STATIC_DRAW);
    [3,3,2,3,1,3].reduce((off,s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,60,off*4);return off+s},0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.ix,gl.STATIC_DRAW);return{vao,n:g.ix.length,tx:g.tx}})}
  mProg.use({VP:cam.VP,eye:cam.eye});gl.uniformMatrix4fv(mProg.loc('bones[0]'),false,bones);gl.uniform1i(mProg.loc('map'),6);
  const tn=new Float32Array(20);['skin','shirt','pants','shoes','hair'].forEach((k,i)=>{const h=tintFor[k];if(h)tn.set([...[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)/255),1],i*4)});gl.uniform4fv(mProg.loc('tint[0]'),tn);gl.uniform1fv(mProg.loc('avg[0]'),M.avg);gl.uniform1f(mProg.loc('crack'),crackFor);gl.uniform3fv(mProg.loc('skinCol'),M.skin);
  for(const v of vaos){gl.activeTexture(gl.TEXTURE6);gl.bindTexture(gl.TEXTURE_2D,v.tx);gl.bindVertexArray(v.vao);gl.drawElements(gl.TRIANGLES,v.n,gl.UNSIGNED_INT,0)}
  gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)}}
skinModel(me.character);skinModel(rival.character);
// ---------- Possession: the CPU takes over the "me" role, so it runs the very same moves
let cpu=false,ai={},selecting=false;
const pad=()=>({x:0,y:0,shoot:false,dunk:false,queue:null,sizeUp:false});
function swapRoles(){[me,rival]=[rival,me];cpu=!cpu}
function newPlay(){ai={in:pad(),t:0,next:.6,go:1.8+random()*3,spot:[random()*7-3.5,0,random()*3-1],rel:METER_T*(.8+random()*.26),jump:1}}
function moveToward(a,dir){const back=norm([a.x,0,a.z-hoop[2]]),side=[back[2],0,-back[0]];return{x:dot(dir,side),y:dot(dir,back)}}
function think(dt){const I=ai.in=pad();if(game.over)return;
 if(game.shot){I.shoot=!game.shot.released&&(game.shot.mt||0)<ai.rel;return}
 if(game.phase!='dribble')return;
 ai.t+=dt;const d=hypot(me.x-hoop[0],me.z-hoop[2]),attack=ai.t>ai.go;
 const goal=attack&&d>2.4?[hoop[0],0,hoop[2]+1.6]:ai.spot,to=sub(goal,[me.x,0,me.z]);
 if(len(to)>.3)Object.assign(I,moveToward(me,norm(to)));else ai.spot=[random()*7-3.5,0,random()*3-1];
 if(ai.t>ai.next&&!attack){ai.next=ai.t+.5+random()*.8;
  if(random()<.15)I.sizeUp=true;else I.queue=['cross','between','behind','hesi','snatch'][random()*5|0]}
 if(attack&&(d<3.2||ai.t>ai.go+1.5)){if(d<3.6&&random()<.4&&!ai.tried){I.dunk=true;ai.tried=true}else I.shoot=true}}
const basePlayer=updatePlayer,baseRival=updateRival,baseBall=onBallEvents,basePoss=endPossession,baseEnd=endGame,baseStart=startMode,baseMenu=enterMenu,baseUpdate=update;
updatePlayer=dt=>{if(!cpu)return basePlayer(dt);const user={...input};think(dt);Object.assign(input,ai.in);basePlayer(dt);Object.assign(input,user,{queue:null,sizeUp:false,dunk:false})};
// you on defence: joystick moves, Shoot jumps to contest
updateRival=dt=>{if(!cpu||rival.rag||rival.ankle)return baseRival(dt);const a=rival,D=a.character.dims;
 const back=norm([a.x,0,a.z-hoop[2]]),side=[back[2],0,-back[0]],want=mul(add(mul(side,input.x),back,input.y),3.6);
 a.vx+=(want[0]-a.vx)*min(1,dt*9);a.vz+=(want[2]-a.vz)*min(1,dt*9);a.x=clamp(a.x+a.vx*dt,-7,7);a.z=clamp(a.z+a.vz*dt,-5,5.2);
 const gx=a.x-me.x,gz=a.z-me.z,g=hypot(gx,gz);if(g<.62&&g>.001){a.x=me.x+gx/g*.62;a.z=me.z+gz/g*.62}
 a.yaw=Math.atan2(me.x-a.x,me.z-a.z);
 if(input.shoot&&ai.jump>=1)ai.jump=0;ai.jump=min(1,ai.jump+dt/.65);const up=sin(PI*ai.jump),jump=up*.5;
 const pose=a.blender.apply('guard',defensePose(D.k,game.clock,ai.jump<1?up:0),dt);
 stepFeet(a.feet,a,D,dt,[],jump>.03?jump:null);a.J=solveSkeleton(D,toRigPose(a,pose,jump,0,a.feet))};
onBallEvents=events=>{const s=game.score;baseBall(events);if(cpu){game.oppScore+=game.score-s;game.score=s}};
endPossession=()=>{if(!hasDefender())return basePoss();
 if(game.score>=(game.mode=='park'?11:21))return endGame(true,'You win');
 if(game.oppScore>=(game.mode=='park'?11:21))return endGame(false,'CPU wins');
 if(game.over)return;swapRoles();newPlay();
 me.place(0,1.2,PI);rival.place(0,-.2,0);me.rag=rival.rag=me.ankle=rival.ankle=null;
 Object.assign(game,{phase:'dribble',shot:null,drive:null,pass:null,celebrate:null,sizeQueue:[],loop:null,meter:null,streak:0,freeze:0,contest:0,sb:0,ball:createBall()});
 game.handler.reset(1);flash(cpu?'Defense!':'Your ball','#ffd23f')};
endGame=(w,t)=>{if(cpu)swapRoles();baseEnd(w,t)};
enterMenu=()=>{if(cpu)swapRoles();selecting=false;sel.hidden=true;baseMenu()};
startMode=mode=>{if(cpu)swapRoles();me.ankle=rival.ankle=me.rag=null;newPlay();baseStart(mode);openSelect()};
update=dt=>{if(!selecting)baseUpdate(dt)};
// ---------- Player select
const pick={p1:'ch01',com:null,side:'p1'},sel=document.createElement('div');sel.id='sel';sel.hidden=true;document.body.appendChild(sel);
// the chosen player is remembered and is the one shown in the main menu
try{const p=localStorage.getItem('ghh-pick');if(CHARS[p])pick.p1=p}catch{}
function setPick(id){if(!CHARS[id])return;pick.p1=id;try{localStorage.setItem('ghh-pick',id)}catch{}}
function openSelect(){selecting=true;pick.com=null;pick.side='p1';sel.hidden=false;drawSelect()}
function drawSelect(){
 const card=s=>{const id=pick[s],look=!id?0:s=='p1'?window.GHH.store[id]?.look||0:rival.character.pickLook||0;
  return`<button class="side ${s} ${pick.side==s?'on':''}" data-s="${s}"><small>${s=='p1'?'YOU':'CPU'}</small>${id?`<img src="${id}_card.png" data-look="${look}" alt="">`:'<i>?</i>'}<strong>${CHARS[id]||'Random'}</strong></button>`};
 sel.innerHTML=`<header><button data-a="back">Back</button><h1>Select player</h1></header>
 <div class="vs">${card('p1')}<b>VS</b>${card('com')}</div>
 <h3>${pick.side=='p1'?'Choose your player':'Choose the CPU player'}</h3>
 <div class="grid">${Object.keys(CHARS).map(id=>`<button class="card ${pick.p1==id?'p1':pick.com==id?'com':''}" data-c="${id}"><img src="${id}_card.png" alt=""><span>${CHARS[id]}</span></button>`).join('')}</div>
 <div id="sellevels"></div><div id="selname"></div>
 <div class="bar"><button data-a="random">Random</button><button data-a="go">Play</button></div>`}
sel.onclick=e=>{const t=e.target.closest('button');if(!t)return;const{s,c,a}=t.dataset,ids=Object.keys(CHARS),any=()=>ids[random()*ids.length|0];
 if(s)pick.side=s;if(c){pick[pick.side]=c;loadModel(c)}if(a=='random')pick[pick.side]=any();if(pick.side=='p1')setPick(pick.p1);
 if(a=='back'){selecting=false;sel.hidden=true;$('quit').click();return}
 if(a=='go'){const com=pick.com||any();me.character.model=pick.p1;rival.character.model=com;loadModel(pick.p1);loadModel(com);selecting=false;sel.hidden=true;return}
 drawSelect()};
for(const e of['pointerdown','touchstart'])sel.addEventListener(e,v=>v.stopPropagation());
loadModel('ch01');

'use strict';
// Downloaded characters on the game's own skeleton, CPU offence, and player select.
// No animation code is changed: every move is the same one the coded player uses.
const CHARS={ch01:'Ace',ch16:'Doc',ch17:'Foreman',parasite:'Parasite',ch02:'Sunny',ch23:'Blazer',ch32:'Jumpsuit',copzombie:'Cop Zombie',survivor:'Survivor',yaku:'Yaku'};
let tintFor={};
// which part of the body each vertex is (0 skin, 1 top, 2 pants, 3 shoes, 4 hair), from its bone and texture colour
function tagParts(v,img,J,skinRef){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,256,256);const px=x.getImageData(0,0,256,256).data;
 const n=v.length/8,part=new Uint8Array(n),lum=new Float32Array(n),wrap=t=>((t%1)+1)%1*255|0;
 const col=i=>{const o=(wrap(v[i*8+4])*256+wrap(v[i*8+3]))*4;return[px[o],px[o+1],px[o+2]]},bone=i=>v[i*8+7]>=.5?v[i*8+5]:v[i*8+6];
 if(!skinRef.c){const h=[];for(let i=0;i<n;i++)if(bone(i)==5||bone(i)==8)h.push(col(i));if(h.length)skinRef.c=[0,1,2].map(k=>h.map(a=>a[k]).sort((a,b)=>a-b)[h.length>>1])}
 for(let i=0;i<n;i++){const b=bone(i),y=v[i*8+1],a=col(i),s=skinRef.c,skin=s&&Math.hypot(a[0]-s[0],a[1]-s[1],a[2]-s[2])<42;lum[i]=(a[0]*.3+a[1]*.6+a[2]*.1)/255;
  part[i]=b==11||b==14||((b==10||b==13)&&y<J.RightFoot[1]+5)?3:b==5||b==8||skin?0:b==2?(y>J.Head[1]+7?4:0):b==0?(y>J.Hips[1]+8?1:2):b>=9?2:1}
 return{part,lum}}
const BN=['Hips','Spine2','Head','RightArm','RightForeArm','RightHand','LeftArm','LeftForeArm','LeftHand','RightUpLeg','RightLeg','RightFoot','LeftUpLeg','LeftLeg','LeftFoot'];
const mProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;layout(location=2)in vec2 t;layout(location=3)in vec3 sk;layout(location=4)in float rg;flat out int r;
uniform mat4 VP,bones[15];out vec3 p,n;out vec2 uv;
void main(){mat4 m=bones[int(sk.x)]*sk.z+bones[int(sk.y)]*(1.-sk.z);p=(m*vec4(a,1)).xyz;n=mat3(m)*nn;uv=t;r=int(rg+.5);gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n;in vec2 uv;out vec4 o;uniform sampler2D map;flat in int r;uniform vec4 tint[5];uniform float avg[5];
void main(){vec4 c=texture(map,uv);if(c.a<.4)discard;if(tint[r].a>.5){float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=tint[r].rgb*clamp(l/max(avg[r],.08),.25,1.6);}vec3 N=normalize(n);if(dot(N,eye-p)<0.)N=-N;o=vec4(shade(c.rgb,N,p,.7,.025),0);}`);
const models={};
function loadModel(id){if(models[id])return;const M=models[id]={ready:false};
 fetch(`${id}.bin`).then(r=>{if(!r.ok)throw Error(r.status);return r.arrayBuffer()}).then(async buf=>{
  const n=new DataView(buf).getUint32(0,true),meta=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));let o=4+n;
  M.joints=meta.joints;M.groups=[];const skinRef={},sum=[0,0,0,0,0],cnt=[0,0,0,0,0];
  for(const g of meta.groups){const v=new Float32Array(buf,o,g.v*8);o+=g.v*32;const ix=new Uint32Array(buf,o,g.i);o+=g.i*4;
   const img=new Image();img.src=g.tex;await img.decode();
   gl.activeTexture(gl.TEXTURE6);const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0);
   const tag=tagParts(v,img,meta.joints,skinRef);tag.part.forEach((p,i)=>{sum[p]+=tag.lum[i];cnt[p]++});
   M.groups.push({v,ix,tx,part:tag.part})}
  M.avg=new Float32Array(sum.map((s,i)=>s/(cnt[i]||1)));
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
 for(const g of M.groups){const src=g.v,n=src.length/8,out=new Float32Array(n*12),N=new Float32Array(n*3);
  for(let i=0;i<n;i++){const o=i*8,v=[src[o],src[o+1],src[o+2]],a=src[o+5],b=src[o+6],w=src[o+7];
   out.set(add(mul(fit[a](v),w),fit[b](v),1-w),i*12);out.set([src[o+3],src[o+4],a,b,w,g.part[i]],i*12+6)}
  const at=i=>[out[i*12],out[i*12+1],out[i*12+2]];
  for(let t=0;t<g.ix.length;t+=3){const i=[g.ix[t],g.ix[t+1],g.ix[t+2]],f=cross(sub(at(i[1]),at(i[0])),sub(at(i[2]),at(i[0])));for(const k of i)for(let j=0;j<3;j++)N[k*3+j]+=f[j]}
  for(let i=0;i<n;i++)out.set(norm([N[i*3],N[i*3+1],N[i*3+2]]),i*12+3);
  g.out=out}}
function skinModel(c){const orig=c.draw.bind(c);let key='',vaos=[];
 c.draw=(cam,bones,tint)=>{const M=models[c.model];if(!M||!M.ready)return orig(cam,bones,tint);
  const k=c.model+JSON.stringify([c.dims.k,c.dims.w,c.dims.sw]);
  if(k!==key){key=k;fitModel(M,c.dims);vaos=M.groups.map(g=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,g.out,gl.STATIC_DRAW);
    [3,3,2,3,1].reduce((off,s,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,s,gl.FLOAT,false,48,off*4);return off+s},0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,g.ix,gl.STATIC_DRAW);return{vao,n:g.ix.length,tx:g.tx}})}
  mProg.use({VP:cam.VP,eye:cam.eye});gl.uniformMatrix4fv(mProg.loc('bones[0]'),false,bones);gl.uniform1i(mProg.loc('map'),6);
  const tn=new Float32Array(20);['skin','shirt','pants','shoes','hair'].forEach((k,i)=>{const h=tintFor[k];if(h)tn.set([...[1,3,5].map(j=>parseInt(h.slice(j,j+2),16)/255),1],i*4)});gl.uniform4fv(mProg.loc('tint[0]'),tn);gl.uniform1fv(mProg.loc('avg[0]'),M.avg);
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
document.head.insertAdjacentHTML('beforeend',`<style>#sel{position:fixed;inset:0;z-index:50;overflow:auto;background:linear-gradient(#5d7794,#233029 60%,#0c0e10);color:#fff;font:600 14px Georgia,serif;display:flex;flex-direction:column;padding:env(safe-area-inset-top) max(10px,env(safe-area-inset-right)) env(safe-area-inset-bottom) max(10px,env(safe-area-inset-left))}
#sel[hidden]{display:none}#sel .vs{display:flex;justify-content:space-between;align-items:center;flex:1;min-height:150px}#sel .big{width:38%;height:34vh;object-fit:contain;cursor:pointer}#sel .q{font-size:80px;text-align:center}#sel b{font-size:44px}
#sel .names{display:flex;justify-content:space-between}#sel .names button.on{border-color:#ff7a1a}#sel button{background:#0008;color:#fff;border:2px solid #777;font:inherit;padding:9px 14px}
#sel .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px auto;width:min(100%,520px)}#sel .card{aspect-ratio:3/4;background:#40454d;border:3px solid #777;overflow:hidden;padding:0;font-size:24px}
#sel .card img{width:100%;height:100%;object-fit:cover;object-position:top;transform:scale(1.35);transform-origin:top}#sel .card.p1{border-color:#ff7a1a}#sel .card.com{border-color:#fff}#sel .bar{display:flex;justify-content:center;gap:8px;margin-bottom:8px}</style>`);
function openSelect(){selecting=true;pick.com=null;pick.side='p1';sel.hidden=false;drawSelect()}
function drawSelect(){const big=id=>id?`<img class="big" src="${id}_card.png">`:'<div class="big q">?</div>';
 sel.innerHTML=`<div class="vs">${big(pick.p1)}<b>Vs</b>${big(pick.com)}</div>
 <div class="names"><button data-s="p1" class="${pick.side=='p1'?'on':''}">1P ${CHARS[pick.p1]}</button><button data-s="com" class="${pick.side=='com'?'on':''}">COM ${CHARS[pick.com]||'Random'}</button></div>
 <div class="grid">${Object.keys(CHARS).map(id=>`<button class="card ${pick.p1==id?'p1':pick.com==id?'com':''}" data-c="${id}"><img src="${id}_card.png" alt="${CHARS[id]}"></button>`).join('')}${'<div class="card" style="display:grid;place-items:center">🔒</div>'.repeat(4)}</div>
 <div class="bar"><button data-a="go">Play</button><button data-a="random">Random</button><button data-a="back">Back</button></div>`}
sel.onclick=e=>{const t=e.target.closest('button');if(!t)return;const{s,c,a}=t.dataset,ids=Object.keys(CHARS),any=()=>ids[random()*ids.length|0];
 if(s)pick.side=s;if(c){pick[pick.side]=c;loadModel(c)}if(a=='random')pick[pick.side]=any();
 if(a=='back'){selecting=false;sel.hidden=true;$('quit').click();return}
 if(a=='go'){const com=pick.com||any();me.character.model=pick.p1;rival.character.model=com;loadModel(pick.p1);loadModel(com);selecting=false;sel.hidden=true;return}
 drawSelect()};
for(const e of['pointerdown','touchstart'])sel.addEventListener(e,v=>v.stopPropagation());
loadModel('ch01');

'use strict';
// Downloaded characters on the game's own skeleton, CPU offence, and player select.
// No animation code is changed: every move is the same one the coded player uses.
const CHARS={custom:'MyPLAYER',ch01:'Ace',ch16:'Doc',ch17:'Foreman',parasite:'Parasite',ch02:'Sunny',ch23:'Blazer',ch32:'Jumpsuit'};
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
void main(){vec4 c=texture(map,uv);if(c.a<.4)discard;if(tint[r].a>.5){float l=dot(c.rgb,vec3(.3,.6,.1));c.rgb=tint[r].rgb*clamp(l/max(avg[r],.08),.6,1.5);}vec3 N=normalize(n);if(dot(N,eye-p)<0.)N=-N;o=vec4(shade(c.rgb,N,p,.7,.025),0);}`);
const models={};
function loadModel(id){if(id=='custom'){models.custom={ready:false,coded:true};return}if(models[id])return;const M=models[id]={ready:false};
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
// downloaded hands are curled and reach into the ball: mould the palm side onto the ball's surface
// (the ball sits .07 along the hand and BR+.018 out from the palm, the same spot the dribble holds it)
function cupHand(v,L,s){const f=L.dir,n=norm(sub([s,0,0],mul(f,f[0]*s))),d=sub(v,L.wr),x=dot(d,f)-.07,z=dot(d,cross(f,n)),r=BR*BR-x*x-z*z;
 if(r<=0)return v;const over=dot(d,n)-(BR+.018-Math.sqrt(r));return over>0?sub(v,mul(n,over)):v}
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
  const place=v=>{const d=sub(v,S),h=dot(d,src);return add(t,akRot(Q,add(mul(d,ky),src,hand?0:h*(along-ky))))};
  return hand?v=>cupHand(place(v),i==5?R:Lf,i==5?1:-1):place});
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
const oldNew=newPlay;newPlay=()=>{oldNew();const r=random();ai.kind=r<.45?'dunk':r<.8?'three':'mid';ai.go=3+random()*3;
 if(ai.kind=='three')ai.spot=[random()*6-3,0,1.5+random()*1.5]};
function moveToward(a,dir){const back=norm([a.x,0,a.z-hoop[2]]),side=[back[2],0,-back[0]];return{x:dot(dir,side),y:dot(dir,back)}}
function think(dt){const I=ai.in=pad();if(game.over)return;
 if(game.shot){I.shoot=!game.shot.released&&(game.shot.mt||0)<ai.rel;return}
 if(game.phase!='dribble')return;
 ai.t+=dt;const d=hypot(me.x-hoop[0],me.z-hoop[2]),attack=ai.t>ai.go;
 if(attack&&ai.kind=='three'){const far=sub(ai.spot,[me.x,0,me.z]);if(len(far)>.4&&ai.t<ai.go+2)Object.assign(I,moveToward(me,norm(far)));else I.shoot=true;return}
 const goal=attack&&d>2.4?[hoop[0],0,hoop[2]+1.6]:ai.spot,to=sub(goal,[me.x,0,me.z]);
 if(len(to)>.3)Object.assign(I,moveToward(me,norm(to)));else ai.spot=[random()*7-3.5,0,random()*3-1];
 if(ai.t>ai.next&&!attack){ai.next=ai.t+.3+random()*.5;
  if(random()<.15)I.sizeUp=true;else I.queue=['cross','between','behind','hesi','snatch'][random()*5|0]}
 if(attack&&(d<3.2||ai.t>ai.go+1.5)){if(d<4&&ai.kind=='dunk'&&!ai.tried){I.dunk=true;ai.tried=true}else I.shoot=true}}
const basePlayer=updatePlayer,baseRival=updateRival,baseBall=onBallEvents,basePoss=endPossession,baseEnd=endGame,baseStart=startMode,baseMenu=enterMenu,baseUpdate=update;
updatePlayer=dt=>{if(!cpu)return basePlayer(dt);const user={...input};think(dt);Object.assign(input,ai.in);basePlayer(dt);Object.assign(input,user,{queue:null,sizeUp:false,dunk:false})};
// you on defence: joystick moves, Shoot jumps to contest
updateRival=dt=>{if(!cpu||rival.rag||rival.ankle||(game.drive?.hit&&!game.drive.fell))return baseRival(dt);const a=rival,D=a.character.dims;
 const back=norm([a.x,0,a.z-hoop[2]]),side=[back[2],0,-back[0]],top=(2.7+attr('speed')/99*1.7)*1.07*(a.recover>0?1.3:1),idle=hypot(input.x,input.y)<.12,
  to=norm([hoop[0]-me.x,0,hoop[2]-me.z]),spot=sub(add([me.x,0,me.z],to,.75),[a.x,0,a.z]),far=len(spot),
  want=idle?(far>.08?mul(spot,min(top,far*4)/far):[0,0,0]):mul(add(mul(side,input.x),back,input.y),top);
 if(!window.DEF?.move(a,dt,want)){const lat=want[0]*side[0]+want[2]*side[2],fwd=want[0]*back[0]+want[2]*back[2],tx=side[0]*lat*1.05+back[0]*fwd*.7,tz=side[2]*lat*1.05+back[2]*fwd*.7,acc=idle?8:12;a.vx+=(tx-a.vx)*min(1,dt*acc);a.vz+=(tz-a.vz)*min(1,dt*acc);a.x=clamp(a.x+a.vx*dt,-7,7);a.z=clamp(a.z+a.vz*dt,-5,5.2)}
 const gx=a.x-me.x,gz=a.z-me.z,g=hypot(gx,gz);if(g<.8&&g>.001){const push=(.8-g)/g;a.x+=gx*push*.55;a.z+=gz*push*.55;if(!window.flipping?.()){me.x-=gx*push*.45;me.z-=gz*push*.45;const into=(me.vx*gx+me.vz*gz)/g;if(into>.7){me.vx*=.4;me.vz*=.4;a.vx-=gx/g*into*.15;a.vz-=gz/g*into*.15}}}
 a.yaw=Math.atan2(me.x-a.x,me.z-a.z);
 if(input.shoot&&ai.jump>=1)ai.jump=0;ai.jump=min(1,ai.jump+dt/.7);const up=sin(PI*ai.jump),jump=up*.55;
 const blocking=a.act&&a.act.type=='block',bp=blocking?blockPose(D.k,a.act.t):null;
 let pose=bp||defensePose(D.k,game.clock,ai.jump<1?max(up,.2):.18);
 pose=a.blender.apply(blocking?'block':'guard',pose,dt);
 const lift=bp?bp.jump:jump;a.stanceW=.5;a.stanceF=.07;stepFeet(a.feet,a,D,dt,[],lift>.03?lift:null);a.J=solveSkeleton(D,toRigPose(a,pose,lift,0,a.feet))};
onBallEvents=events=>{const s=game.score;baseBall(events);if(cpu&&game.score-s==3)window.startFlip?.();else if(cpu&&game.score>s&&hypot(me.x,me.z-hoop[2])>6.6)window.startFlip?.();if(cpu){game.oppScore+=game.score-s;game.score=s}};
endPossession=()=>{if(!hasDefender())return basePoss();
 if(game.score>=capOf())return endGame(true,'You win');
 if(game.oppScore>=capOf())return endGame(false,'CPU wins');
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
function setPick(id){if(!CHARS[id]||window.locked?.(id))return;pick.p1=id;try{localStorage.setItem('ghh-pick',id)}catch{}}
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
sel.onclick=e=>{const t=e.target.closest('button');if(!t)return;const{s,c,a}=t.dataset,ids=Object.keys(CHARS),real=ids.filter(i=>i!='custom'),any=()=>real[random()*real.length|0];
 if(s)pick.side=s;if(c){pick[pick.side]=c;loadModel(c)}if(a=='random')pick[pick.side]=any();if(pick.side=='p1')setPick(pick.p1);
 if(a=='back'){selecting=false;sel.hidden=true;$('quit').click();return}
 if(a=='go'){const com=pick.com||any();me.character.model=pick.p1;rival.character.model=com;loadModel(pick.p1);loadModel(com);selecting=false;sel.hidden=true;return}
 drawSelect()};
for(const e of['pointerdown','touchstart'])sel.addEventListener(e,v=>v.stopPropagation());
loadModel('ch01');

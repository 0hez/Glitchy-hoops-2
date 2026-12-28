'use strict';
// MY PARK: walk the neighborhood, step on a court spot, then practice or play.
(()=>{
const COURTS=[['Home Court',0,0,[.16,.3,.62]],['The Cage',22,0,[.6,.18,.14]],['Sunset Court',-22,0,[.13,.42,.34]],['Uptown Court',0,24,[.35,.22,.55]]];
const L=[],add_=(m,p,S,id,col=[1,1,1],style=0)=>L.push({m,p,S,id,col,style}),box=(p,S,col,id=6)=>add_(cube,p,S,id,col);
box([0,-.2,9],[72,.2,58],[.2,.2,.22]);
for(const[,x,z,col]of COURTS){box([x,-.06,z],[15.4,.12,16],col);
 for(const[px,pz,w,d]of[[0,-7,14,.1],[0,7,14,.1],[-7,0,.1,14],[7,0,.1,14],[0,-1.6,4.9,.1],[-2.4,-4.3,.1,5.4],[2.4,-4.3,.1,5.4]])box([x+px,.01,z+pz],[w,.02,d],[.92,.92,.9]);
 box([x,1.6,z-6.9],[.18,3.2,.18],[.25,.25,.27]);box([x,3.45,z-6.45],[1.8,1.1,.1],[.85,.87,.9]);
 if(x||z){box([x,3.05,z-5.9],[.46,.05,.46],[1,.4,.1]);box([x,2.85,z-5.9],[.34,.35,.34],[.9,.9,.9])}
 box([x,.02,z+5.6],[1.8,.03,1.8],[1,.82,.15]);
 for(let i=-7;i<=7;i+=2)box([x+i,1,z-8.2],[.08,2,.08],[.3,.3,.32]);box([x,2,z-8.2],[14,.06,.06],[.3,.3,.32])}
// brownstones around the block
const brick=[[.55,.25,.18],[.45,.3,.22],[.62,.4,.28],[.38,.2,.18]];
const house=(x,z,w,d,fl,i)=>{const h=fl*1.6;add_(cube,[x,h/2-.15,z],[w,h,d],4,brick[i%4],0);box([x,h,z],[w+.3,.25,d+.3],[.3,.22,.18])};
for(let i=0;i<11;i++){const x=-32+i*6.4;house(x,-13,6,5,4+i*7%3,i);house(x,37,6,5,3+i*5%3,i+1)}
for(let i=0;i<7;i++){const z=-6+i*6.4;house(-35,z,5,6,3+i%3,i+2);house(35,z,5,6,4+i%2,i+3)}
// sidewalks, trees, benches and a ball sculpture in the plaza
box([0,-.07,12],[62,.1,4],[.5,.48,.45]);
for(let x=-28;x<=28;x+=8){box([x,1,12],[.25,2,.25],[.3,.2,.12]);add_(sphere,[x,2.7,12],[1,1,1],9,[.17,.34,.12]);box([x+3,.4,12],[2,.12,.5],[.45,.28,.14])}
box([14,.8,22],[1.2,1.6,1.2],[.6,.58,.54]);add_(sphere,[14,2.8,22],[1.2,1.2,1.2],6,[.95,.45,.1]);

const style=document.createElement('style');style.textContent=`body.walk #pad,body.walk #score,body.walk #info,body.walk #stam{display:none!important}
#spot{position:fixed;z-index:20;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 24px);padding:12px;border-radius:14px;background:#000d;color:#fff;text-align:center;font:800 18px system-ui}
#spot button{margin:10px 6px 0;padding:14px 22px;border:0;border-radius:10px;background:#ff7a2f;color:#fff;font:800 16px system-ui}
#spot[hidden]{display:none}#sel.parksel .side.com,#sel.parksel .vs b{display:none}`;document.head.append(style);
const card=el('div',{id:'spot',hidden:true});document.body.append(card);
let fromPark=false,at=null,last=[0,5.6];
const oldStart=startMode;
startMode=m=>{if(m!='mypark'){document.body.classList.remove('walk');sel.classList.remove('parksel');card.hidden=true;return oldStart(m)}
 oldStart('practice');game.mode='mypark';document.body.classList.add('walk');me.place(last[0],last[1],PI);flash('My Park');
 fromPark=false;sel.classList.add('parksel');const go=sel.querySelector('[data-a=go]');if(go)go.textContent='Enter My Park';
 const relabel=new MutationObserver(()=>{const b=sel.querySelector('[data-a=go]');if(b&&sel.classList.contains('parksel')&&b.textContent!='Enter My Park')b.textContent='Enter My Park'});relabel.observe(sel,{childList:true,subtree:true})};
function join(mode){last=[me.x,me.z];arcadeTarget=0;card.hidden=true;startMode(mode);selecting=false;sel.hidden=true;fromPark=true}
function backToPark(){startMode('mypark');selecting=false;sel.hidden=true;$('end').hidden=true}
for(const id of['quit','leave']){const old=$(id).onclick;$(id).onclick=e=>{if(fromPark)return backToPark();document.body.classList.remove('walk');card.hidden=true;old.call($(id),e)}}
const oldUpdate=update;
update=dt=>{if(game.mode!='mypark'||selecting){card.hidden=true;return oldUpdate(dt)}
 const D=me.character.dims,n=max(1,hypot(input.x,input.y)),ease=min(1,dt*10);game.clock+=dt;me.cap=null;me.capOut=null;
 me.vx+=(input.x/n*4.6-me.vx)*ease;me.vz+=(input.y/n*4.6-me.vz)*ease;me.x=clamp(me.x+me.vx*dt,-31,31);me.z=clamp(me.z+me.vz*dt,-9,33);
 if(hypot(me.vx,me.vz)>.3)me.yaw=Math.atan2(me.vx,me.vz);
 const pose=me.blender.apply('idle',relaxedPose(D.k,hypot(me.vx,me.vz),game.clock),dt);stepFeet(me.feet,me,D,dt,[],null);me.J=solveSkeleton(D,toRigPose(me,pose,0,0,me.feet));
 game.ball.p=[0,-20,0];if(typeof sb!='undefined')sb.style.display='none';
 const c=COURTS.find(([,x,z])=>hypot(me.x-x,me.z-z-5.6)<1.6)||null;
 if(c!==at){at=c;if(c)card.replaceChildren(el('div',{textContent:c[0]}),el('button',{type:'button',textContent:'Practice',onclick:()=>join('practice')}),el('button',{type:'button',textContent:'Play Game',onclick:()=>join('park')}))}
 card.hidden=!c};
const oldCam=cameraGoal;
cameraGoal=()=>game.mode!='mypark'?oldCam():{eye:[me.x,4.2,me.z+7],look:[me.x,1.2,me.z-1],shift:[0,0],stiff:6};
const oldWorld=drawWorld;
drawWorld=(cam,shadow)=>{if(game.mode!='mypark')return oldWorld(cam,shadow);const keep=props,city=drawCity,sq=drawSquare;
 // same sky and lighting, but the neighborhood replaces the single court
 const{F,R,U,VP,tn,as,shift,eye}=cam;gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,cw,ch);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 for(const t of[gl.TEXTURE2,gl.TEXTURE3]){gl.activeTexture(t);gl.bindTexture(gl.TEXTURE_2D,null)}gl.bindVertexArray(null);
 sky.use({F:add(add(F,R,-shift[0]*tn*as),U,-shift[1]*tn),R:mul(R,tn*as),U:mul(U,tn)});gl.drawArrays(gl.TRIANGLES,0,3);cityEye=eye;
 const t=theme;obj.use({VP,eye,ball:shadow.ball,pl:shadow.a,pl2:shadow.b,floorA:t.floorA,floorB:t.floorB,paint:t.paint,floorType:t.floorType});
 for(const q of L){obj.use({style:q.style});drawObj(q.m,q.p,q.S,q.id,identity3,q.col)}};
// main menu tile
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();play('mypark')}},el('b',{textContent:'My Park'}),el('span',{textContent:'Walk the neighborhood and pick a court'}));
tile.style.setProperty('--hue','#ff7a2f');$('carousel').prepend(tile);
})();

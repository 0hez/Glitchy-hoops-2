'use strict';
// MY PARK: walk the neighborhood, step on a court spot, then practice or play.
(()=>{
let COURTS=[['Home Court',0,0,[.16,.3,.62]],['The Cage',22,0,[.6,.18,.14]],['Sunset Court',-22,0,[.13,.42,.34]],['Uptown Court',0,24,[.35,.22,.55]]];
let L=[],map='';
// City Block: a 3 x 3 grid of courts in a tree-lined lawn under the skyline
const FOUR=COURTS,NINE=[0,22,44].flatMap((z,r)=>[0,21,-21].map((x,c)=>['Court '+(r*3+c+1),x,z]));
let BOUND=[-31,31,-9,34];
const SIX=FOUR.concat([['Alpine Court 5',22,24],['Alpine Court 6',-22,24]]);
function palm2(x,z,h){add_(null,[x,0,z],[h/5.37,h/5.37,h/5.37],0,[1,1,1],0);L[L.length-1].nat='palm'}
function strand(x0,z0,x1,z1,y){for(let i=0;i<=24;i++){const t=i/24,p=[mix(x0,x1,t),y-.9*sin(t*PI),mix(z0,z1,t)];box(p,[.05,.05,.05],[.05,.05,.05]);if(i%3==1)ball([p[0],p[1]-.12,p[2]],.11,[1,.8,.42],7)}}
function beach(){
 const edge=[[-32,-12],[32,-12],[32,36],[-32,36]];
 // curved low wall, then poles with string lights, all the way around
 edge.forEach(([ax,az],i)=>{const[bx,bz]=edge[(i+1)%4],n=Math.ceil(hypot(bx-ax,bz-az)/.8),ox=az==bz?0:1,oz=1-ox;
  for(let k=0;k<n;k++){const t=k/n,w=1.1*sin(k*.22),x=ax+(bx-ax)*t+ox*w,z=az+(bz-az)*t+oz*w;box([x,.25,z],[.95,.62,.95],[.52,.34,.24]);box([x,.6,z],[1,.12,1],[.68,.5,.36])}
  for(let k=0;k<4;k++){const x=ax+(bx-ax)*k/4,z=az+(bz-az)*k/4,x2=ax+(bx-ax)*(k+1)/4,z2=az+(bz-az)*(k+1)/4;post(x,z,6.4,.11,[.3,.24,.18]);strand(x,z,x2,z2,6.3)}
  for(let k=0;k<5;k++){const t=(k+.5)/5,out=3+k%3;palm2(ax+(bx-ax)*t+(az==bz?0:Math.sign(ax+bx)*out),az+(bz-az)*t+(az==bz?Math.sign(az+bz-24)*out:0),7+k*3%4)}});
 // tall palms just inside the wall, clear of the courts
 for(const z of[-7,4,13,21,31])for(const x of[-30,30])palm2(x,z,9+abs(z)%3);
 for(const x of[-20,-11,11,20])palm2(x,34,8.5);
 // lagoons with glowing blue edges on the right and at the back
 for(const[x,z,w,d]of[[42,12,9,48],[14,-22,30,7]]){L.push({nat:'water',p:[x,-.05,z],S:[w,.6,d],col:[1,1,1]});
  for(const k of[-1,1]){const tall=d>w,p=tall?[x+k*w/2,.25,z]:[x,.25,z+k*d/2],S=tall?[.4,.5,d]:[w,.5,.4];box(p,S,[.55,.55,.65]);box([p[0],.54,p[2]],[S[0]*.4,.08,S[2]*(tall?1:.4)],[.1,.5,1],7)}}
 // volcano with lava and pink smoke
 add_(cone,[12,10.5,-70],[34,22,34],6,[.22,.12,.1]);add_(cone,[-2,5,-74],[16,11,16],6,[.12,.08,.08]);
 for(let k=0;k<20;k++){const t=k/20;for(const d of[-.5,.6])box([12+d*(1-t)*9+sin(k+d*3)*.6,t*21,-70+(1-t)*20.3],[.4-t*.2,1.5,.3],[1,.25+t*.2,.2],7)}
 for(let i=0;i<14;i++)ball([12+sin(i*2.3)*(1+i*.2),22+i*.8,-70+cos(i*1.7)*2],1.6+i*.17,[.85,.3+i*.012,.55],7)
 // curved white resort hotel on the left
 for(let i=0;i<22;i++){const a=i/21,x=-62+a*40,z=-30-22*sin(a*PI*.55);for(let f=0;f<6;f++){const y=1.2+f*2.3*(1-a*.25);box([x,y,z],[2.1,1.5,3],[.16,.19,.3]);box([x,y+.1,z+1.55],[1.5,.7,.08],f%2?[.55,.75,1]:[1,.82,.55],7);box([x,y+.95,z+.2],[2.2,.35,3.6],[.75,.78,.85])}}
 // sandy steps with a ball, by the right wall
 for(let k=0;k<4;k++)box([33.5+k*.8,.14+k*.14,34],[.8,.28+k*.28,6],[.62,.42,.3]);ball([30,.28,33],.28,[.62,.24,.06],6)}
function setLayout(){const c=map=='city',a=map=='alps';COURTS=c?NINE:a?SIX:FOUR;BOUND=c?[-31,31,-10,53]:[-31,31,-9,34];PORTAL[0]=c?-10.5:-11;PORTAL[2]=c?11:12}
function tree(x,z,s){add_(null,[x,0,z],[s*1.6,s*1.6,s*1.6],0,[1,1,1],0);L[L.length-1].nat='palm'}
function cityPark(){for(const[,x,z]of NINE){box([x,-.07,z],[17.2,.1,18],[.72,.17,.11]);box([x+7.9,-.015,z+6],[.6,.012,4],[.95,.75,.1]);post(x+9.4,z+8,1,.14,[.9,.9,.9])}
 for(let x=-36;x<=36;x+=6){tree(x,-14-(x/6&1)*2,1.15);tree(x+3,-21,1.4);tree(x,61,1.1)}
 for(let z=-8;z<=56;z+=6.5){tree(-34-(z&1),z,1.2);tree(34+(z&1),z,1.2)}
 const c=[[.3,.14,.1],[.42,.4,.38],[.2,.24,.3],[.5,.42,.32]];
 for(let i=0;i<13;i++){const x=-60+i*10,h=18+i*37%23;house(x,-34-i%2*5,8.5,7,h,c[i%4],3);house(x,82+i%2*5,8.5,7,h*.8,c[(i+1)%4],3)}
 for(let i=0;i<9;i++)for(const s of[-1,1])house(s*(50+i%2*4),-22+i*12,8,9,16+i*29%19,c[(i+s+4)%4],3);
 // billboards on the far towers, floodlights and bleachers
 const F={H:'101101111101101',O:'111101101101111',P:'111101111100100',S:'111100111001111'};
 for(const bx of[-17,13]){box([bx,17,-29],[13,7,.3],[.04,.05,.12]);[...'HOOPS'].forEach((l,i)=>[...F[l]].forEach((v,k)=>{if(v=='1')box([bx-5+i*2.3+k%3*.55,18.6-(k/3|0)*.75,-28.8],[.55,.75,.08],i%2?[1,.25,.15]:[.95,.95,1],7)}))}
 for(const x of[-31,31])for(const z of[-11,22,55]){post(x,z,9,.16,[.15,.15,.17]);box([x,9.2,z],[1.6,.8,.3],[1,.97,.85],7)}
 for(const x of[-30.8,30.8])for(const z of[11,33])for(let k=0;k<4;k++)box([x+Math.sign(x)*k*.5,.25+k*.35,z],[.5,.12,6],[.6,.62,.66])}
const add_=(m,p,S,id,col=[1,1,1],style=0)=>L.push({m,p,S,id,col,style}),box=(p,S,col,id=6)=>add_(cube,p,S,id,col),ball=(p,r,col,id=9)=>add_(sphere,p,[r,r,r],id,col),post=(x,z,h,r,col)=>add_(cyl,[x,h/2,z],[r,h,r],6,col);
const PORTAL=[-11,2.5,12],PR=1.2;
const house=(x,z,w,d,h,col,s=0,roof=[.3,.22,.18])=>{add_(cube,[x,h/2-.15,z],[w,h,d],4,col,s);box([x,h,z],[w+.3,.25,d+.3],roof)};
const ring=fn=>{for(let i=0;i<11;i++){const x=-32+i*6.4;fn(x,-14,i);fn(x,38,i+4)}for(let i=0;i<7;i++){const z=-6+i*6.4;fn(-36,z,i+2);fn(36,z,i+7)}};
const lamp=(x,z,col)=>{post(x,z,4,.14,[.15,.15,.17]);ball([x,4.1,z],.28,col,7)};
const palm=(x,z)=>{add_(null,[x,0,z],[1.6,1.6,1.6],0,[1,1,1],0);L[L.length-1].nat='palm'};
const pine=(x,z,s=1)=>{add_(null,[x,0,z],[s*1.6,s*1.6,s*1.6],0,[1,1,1],0);L[L.length-1].nat='palm'};
const leaf=(x,z)=>{post(x,z,2.2,.28,[.28,.19,.12]);ball([x,2.8,z],1,[.17,.34,.12])};
// name, ground, walkway, court colors, scenery
const MAPS={
 city:['City Blocks',[.2,.2,.22],[.5,.48,.45],[[.16,.3,.62],[.6,.18,.14],[.13,.42,.34],[.35,.22,.55]],()=>{const c=[[.55,.25,.18],[.45,.3,.22],[.62,.4,.28],[.38,.2,.18]];ring((x,z,i)=>house(x,z,6,5,1.6*(4+i*7%3),c[i%4]));for(let x=-28;x<=28;x+=8)leaf(x,9.4);box([14,.8,22],[1.2,1.6,1.2],[.6,.58,.54]);ball([14,2.8,22],1.2,[.95,.45,.1],6)}],
 night:['Cilantro Beach',[.66,.55,.41],[.68,.5,.36],[[.16,.24,.18],[.19,.27,.2],[.16,.24,.18],[.19,.27,.2]],()=>{const g=[[.2,.28,.4],[.28,.2,.38],[.15,.3,.33]],n=[[1,.1,.7],[.1,.9,1],[1,.8,.1]];ring((x,z,i)=>{const h=1.6*(6+i*5%6);house(x,z,5.4,5,h,g[i%3],2);box([x,h*.55,z<0?z+2.56:z>30?z-2.56:z],[3,.35,.15],n[i%3],7)});for(let x=-28;x<=28;x+=8)lamp(x,9.4,n[abs(x)%3]);for(let i=0;i<4;i++)box([14,.6+i*1.2,22],[2.4-i*.5,.25,2.4-i*.5],n[i%3],7)}],
 alps:['Alpine Village',[.75,.78,.82],[.55,.4,.26],[[.55,.1,.1],[.1,.3,.5],[.1,.35,.2],[.3,.3,.36]],()=>{for(let i=0;i<3;i++)ball([14,.9+i*1.3,22],1.1-i*.3,[.97,.98,1],6)}]};
function build(id){map=MAPS[id]?id:'city';const[,ground,walk,cols,scenery]=MAPS[map];L=[];setLayout();
 if(map=='iceland'){box([0,-.2,12],[78,.2,60],[.16,.36,.1]);for(let i=0;i<26;i+=2)box([-37.5+i*3,-.099,12],[3,.01,60],[.2,.43,.12]);
  for(let x=-30;x<=30;x+=1.5)for(const z of[-10.5,14.8,35])for(let j=0;j<3;j++)add_(cone,[x+j*.14,0,z+j%2*.12],[.07,.3,.07],9,[.24,.5,.14])}
 else if(map!='alps'&&map!='city'){box([0,-.2,12],[78,.2,60],ground);box([0,-.07,12],[62,.1,4],walk)}
 if(0)box([PORTAL[0],.05,PORTAL[2]],[4,.1,4],[.32,.1,.5]);map=='city'?cityPark():map=='night'?beach():scenery()}
function travel(id){setCourt(id);build(id)}
const style=document.createElement('style');style.textContent=`body.walk #pad,body.walk #score,body.walk #info,body.walk #stam{display:none!important}
#spot{position:fixed;z-index:20;left:16px;right:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 24px);padding:12px;border-radius:14px;background:#000d;color:#fff;text-align:center;font:800 18px system-ui}
#spot{max-height:60vh;overflow:auto}#spot button{margin:10px 6px 0;padding:14px 22px;border:0;border-radius:10px;background:#ff7a2f;color:#fff;font:800 16px system-ui}
#spot[hidden]{display:none}#sel.parksel .side.com,#sel.parksel .vs b{display:none}`;document.head.append(style);
const card=el('div',{id:'spot',hidden:true});document.body.append(card);
let off=[0,0],fromPark=false,at=null,last=[-7.5,16],portal=null,armed=true,park='';
const oldStart=startMode;
startMode=m=>{offSpot();spotArmed=true;document.body.classList.remove('inpark');if(m!='mypark'){document.body.classList.remove('walk');sel.classList.remove('parksel');card.hidden=true;return oldStart(m)}
 oldStart('practice');game.mode='mypark';document.body.classList.add('walk');travel(park||profile.court);if(!park)last=map=='city'?[10.5,42]:[-7.5,16];me.place(last[0],last[1],PI);portal=null;armed=true;at=null;fromPark=false;flash(MAPS[map][0]);
 sel.classList.add('parksel')};
new MutationObserver(()=>{const b=sel.querySelector('[data-a=go]');if(b&&sel.classList.contains('parksel')&&b.textContent!='Enter My Park')b.textContent='Enter My Park'}).observe(sel,{childList:true,subtree:true});
function join(mode){last=[at[1],at[2]+(at[2]==24||at[2]==44?-10:9.8)];park=map;off=[at[1],at[2]];camYaw=0;camPitch=.36;arcadeTarget=0;card.hidden=true;startMode(mode);selecting=false;sel.hidden=true;fromPark=true;setCourt(park);document.body.classList.add('inpark')}
function backToPark(){startMode('mypark');selecting=false;sel.hidden=true;$('end').hidden=true}
function leave(){offSpot();if(stroll){stroll=null;hop.hidden=true}used=null;spotArmed=true;document.body.classList.remove('inpark');park='';last=[-7.5,16];fromPark=false;portal=null;document.body.classList.remove('walk');card.hidden=true;setCourt(profile.court)}
for(const id of['quit','leave']){const old=$(id).onclick;$(id).onclick=e=>{if(fromPark&&game.mode!='mypark')return backToPark();if(game.mode=='mypark')leave();old.call($(id),e)}}
const btn=(text,fn)=>el('button',{type:'button',textContent:text,onclick:fn});
const exitBtn=el('button',{id:'exitcourt',type:'button',textContent:'Hop off',onclick:()=>window.leaveShootaround()});document.body.append(exitBtn);
style.textContent+=`#exitcourt{display:none;position:fixed;z-index:30;left:16px;bottom:calc(env(safe-area-inset-bottom,0px) + 18px);padding:14px 24px;border-radius:14px;border:2px solid #fff6;background:#000c;color:#fff;font:800 17px system-ui}body.inpark #exitcourt{display:block}body.inpark #quit{display:none!important}`;
// GOT NEXT circle on the side of every court
let stroll=null,used=null;const SPOT=8.1,side=x=>x>0?-1:1,spotX=c=>c[1]+side(c[1])*SPOT,GAP=[-1.8,1.8];let spotZ=0;let onSpot=null,spotArmed=true,hop_=0;
const offSpot=()=>{onSpot=null;hop_=0;document.body.classList.remove('onspot');window.netWait?.(null)};
const inside=(x,z)=>COURTS.some(c=>abs(x-c[1])<7.7&&abs(z-c[2])<8.2);
const status=el('div');
const full=c=>!!window.gnState?.busy.includes(map+':'+c[0]);
const enter=c=>{used={c,z:spotZ};at=c;window.ghOnline=map+':'+c[0];join('practice');window.net.connect()};
let wait_=0;
function getNext(c){wait_=0;
 onSpot=c;at=c;hop_=0;document.body.classList.add('onspot');status.textContent='Waiting for an opponent';
 card.replaceChildren(el('div',{textContent:'GOT NEXT · '+c[0]}),status,btn('Hop off',()=>{const d=side(c[1]);offSpot();spotArmed=false;at=null;card.hidden=true;stroll={t:0,turn:.4,left:.55,speed:.9,d,from:me.yaw}}));card.hidden=false;
 const key=map+':'+c[0];window.netWait?.(key,()=>enter(c))}
function spotStep(dt){const d=side(onSpot[1]),x=spotX(onSpot),z=onSpot[2]+spotZ;
 const k=min(1,dt*10);me.x+=(x-me.x)*k;me.z+=(z-me.z)*k;me.vx=me.vz=0;me.yaw=-d*PI/2;
 if(full(onSpot)){card.hidden=false;wait_=0;const s=window.gnState;status.textContent='Game in progress · you’re '+(s?.pos>1?'#'+s.pos+' in line':'up next');return}
 // open court: stay in line until a real player is paired with you (the court labels start games)
 card.hidden=false;status.textContent='You’ve got next · waiting for a real player'}
window.parkPlay=(i,kind)=>{const c=COURTS[i];if(!c||full(c)||(game.mode!='mypark'&&game.mode!='park'))return false;
 offSpot();spotArmed=false;card.hidden=true;stroll=null;spotZ=GAP[1];
 if(kind=='shoot')enter(c);else{used={c,z:spotZ};at=c;window.ghOnline=map+':'+c[0];join('park');window.net.connect()}return true};
const tags=[];function spotTags(cam){const walking=game.mode=='mypark';for(let i=0;i<max(tags.length,COURTS.length*2);i++){const t=tags[i]||(tags[i]=document.body.appendChild(el('div',{className:'gn',textContent:'GOT NEXT',hidden:true}))),c=COURTS[i>>1];
 const x=c&&spotX(c),z=c&&c[2]+GAP[i&1],p=walking&&!selecting&&c&&hypot(me.x-x,me.z-z)<14&&cam.project([x,1,z]);t.hidden=!p;if(p)t.style.transform=`translate(${p[0]}px,${p[1]}px) translate(-50%,-100%)`}}
style.textContent+=`.gn{position:fixed;left:0;top:0;z-index:1;pointer-events:none;padding:1px 3px;border-radius:2px;background:#000a;border-bottom:1px solid #ffd23f;color:#fff;font:800 7px system-ui;white-space:nowrap}.gn[hidden]{display:none}body.walk.onspot #run{display:none}`;
window.parkJoin=m=>join(m);
window.parkGoto=(id,x,z)=>{show('play');startMode('mypark');selecting=false;sel.hidden=true;$('end').hidden=true;travel(id);park=id;portal=null;armed=false;me.place(x,z,PI)};
// remember the exact spot while a menu is open, then put everything back
window.parkHold=()=>{offSpot();card.hidden=true;hop.hidden=true;stroll=null;cut=null;portal=null;looker=null;
 const s={map,x:me.x,z:me.z,yaw:me.yaw,camYaw,camPitch};document.body.classList.remove('walk');
 return()=>{travel(s.map);game.mode='mypark';me.place(s.x,s.z,s.yaw);camYaw=s.camYaw;camPitch=s.camPitch;armed=false;spotArmed=false;input.x=input.y=0;game.turn=0;document.body.classList.add('walk')}};
const emerge=()=>{card.hidden=true;portal={out:true,t:0};armed=false};
function chooser(){card.replaceChildren(el('div',{textContent:'Where to?'}),...Object.entries(MAPS).map(([id,m])=>btn(m[0],()=>window.portalCut(m[0],()=>{travel(id);park=id;me.place(PORTAL[0],PORTAL[2],0);emerge();flash(m[0],'#c77dff')}))),btn('Stay here',emerge));card.hidden=false}
style.textContent+=`#warp{position:fixed;inset:0;z-index:15;pointer-events:none;background:radial-gradient(circle,#fff 0,#c77dff 18%,#3b0764 55%,#000);animation:warp .6s ease-in forwards}@keyframes warp{0%{clip-path:circle(0)}60%{clip-path:circle(75%)}100%{clip-path:circle(75%);opacity:0}}`;
function warp(){const w=el('div',{id:'warp'});document.body.append(w);setTimeout(()=>w.remove(),650)}
let phase=0,running=false,legsNow=null;
window.clipFrame=clipFrame;
function clipFrame(C,D,u){const L=D.legU+D.legL,arm=D.upper+D.fore,n=C.f.length-1,x=u*n,i=x|0,r=C.f[i].map((v,j)=>mix(v,C.f[min(n,i+1)][j],x-i)),lift=r[0]*L;
 const h=[1,-1].map((s,m)=>{const o=3+m*9;return{w:[s*D.shoulderX+r[o]*arm,D.top-.055+lift+r[o+1]*arm,r[o+2]*arm],pole:r.slice(o+3,o+6),f:norm(r.slice(o+6,o+9)),n:[-s,0,0]}});
 return{pose:{b:[-lift,0,0,r[1],0,0,0,r[2]],h},legs:[0,1].map(m=>r.slice(21+m*3,24+m*3).map(v=>v*L/D.k))}}
const FOOT=[[0,0,.32],[.12,0,-.05],[.26,.05,-.46],[.4,.36,-.5],[.56,.45,-.12],[.72,.36,.34],[.86,.14,.46],[1,0,.32]];
function runFrame(D,u){const k=D.k,drop=(.09+.04*cos(4*PI*(u-.12)))*k,sy=D.top-.055-drop;
 const foot=(v,side)=>{let i=0;while(i<FOOT.length-2&&v>FOOT[i+1][0])i++;const a=FOOT[i],b=FOOT[i+1],t=clamp((v-a[0])/(b[0]-a[0]),0,1);return[side*.11,mix(a[1],b[1],t),mix(a[2],b[2],t)]};
 const h=[1,-1].map(side=>{const s=-cos(2*PI*(u+(side>0?0:.5)-.02)),t=(s+1)/2;
  return{w:[side*(D.shoulderX+mix(.1,-.01,t)*k),sy-mix(.43,.15,t)*k,mix(-.2,.33,t)*k],f:norm([0,mix(-.45,.75,t),mix(.85,.6,t)]),n:[side,0,0],pole:[-side*.35,-.2,-1]}});
 const turn=cos(2*PI*u);
 return{pose:{b:[drop,0,.02*k,.2,0,.11*turn,-.06*turn,-.06],h},legs:[foot(u,1),foot((u+.5)%1,-1)]}}
const runBtn=el('button',{id:'run',type:'button',textContent:'Run'});document.body.append(runBtn);
runBtn.onpointerdown=e=>{e.preventDefault();e.stopPropagation();running=!running;runBtn.classList.toggle('on',running)};
style.textContent+=`#run{display:none;position:fixed;z-index:25;right:18px;bottom:calc(env(safe-area-inset-bottom,0px) + 170px);width:76px;height:76px;border-radius:50%;border:3px solid #ffc08a;background:#a5481f;color:#fff;font:800 18px system-ui;touch-action:none}
#run.on{background:#ff7a2f;border-color:#fff}body.walk #run{display:block}`;
const oldUpdate=update;
update=dt=>{if(game.mode!='mypark'||selecting){card.hidden=true;return oldUpdate(dt)}
 const D=me.character.dims,ease=min(1,dt*10);if(document.querySelector('.k2,.box,#gate'))input.x=input.y=0;game.clock+=dt;me.cap=null;me.capOut=null;
 const gap=hypot(me.x-PORTAL[0],me.z-PORTAL[2]);
 if(!portal&&armed&&gap<PR){portal={t:0};at=null;card.hidden=true;sfx.ui();portal.d=me.z>PORTAL[2]?-1:1}
 if(!portal&&gap>PR+.8)armed=true;
 if(portal){portal.t+=dt;
  if(portal.out){me.vx=0;me.vz=(window.pdir||1)*(portal.t>.1?2.4:0);me.z+=me.vz*dt;me.yaw=me.vz<0?PI:0;if(portal.t>1.5)portal=null}
  else{me.vx=0;me.vz=portal.t<.8?portal.d*.9:0;me.z+=me.vz*dt;me.yaw=portal.d<0?PI:0;if(portal.t>.8&&!portal.open){portal.open=true;window.pdir=-1;chooser()}}}
 else if(stroll){const S=stroll,yaw=S.d*PI/2;S.t+=dt;me.vx=me.vz=0;
  if(S.t<S.turn)me.yaw=mix(S.from,S.from+PI,smooth(S.t/S.turn));
  else{const step=min(S.left,S.speed*dt);S.left-=step;me.yaw=yaw;me.x+=step*S.d;me.vx=S.speed*S.d;if(S.left<=1e-4){stroll=null;me.vx=0;if(S.scene)hop.hidden=true}}}
 else if(onSpot)spotStep(dt);
 else{const px=me.x,pz=me.z,n=max(1,hypot(input.x,input.y));const sx=input.x/n*(running?(window.crawling()?4.2:7.8):2.2),sy=input.y/n*(running?(window.crawling()?4.2:7.8):2.2);me.vx+=(sx*cos(camYaw)+sy*sin(camYaw)-me.vx)*ease;me.vz+=(sy*cos(camYaw)-sx*sin(camYaw)-me.vz)*ease;me.x=clamp(me.x+me.vx*dt,BOUND[0],BOUND[1]);me.z=clamp(me.z+me.vz*dt,BOUND[2],BOUND[3]);
  // courts are sidelines only until you have next (walking off after a game is exempt)
  // the courts are off limits on foot: only a label (or got next) puts you on one
  if(!cut)for(const c of COURTS){const dx=7.7-abs(me.x-c[1]),dz=8.2-abs(me.z-c[2]);if(dx>0&&dz>0){if(dx<dz)me.x=c[1]+(me.x<c[1]?-7.7:7.7);else me.z=c[2]+(me.z<c[2]?-8.2:8.2)}}
  if(hypot(me.vx,me.vz)>.3)me.yaw=Math.atan2(me.vx,me.vz)}
 const sp=hypot(me.vx,me.vz),C=sp<.25?IDLE:window.crawling()?CRAWL:sp>3.4?RUN:WALK;
 phase=(phase+(C===IDLE?dt/IDLE.dur:sp*dt/(C.stride*(D.legU+D.legL))))%1;
 const W=C===RUN?runFrame(D,phase):clipFrame(C,D,phase),pose=me.blender.apply(C===IDLE?'idle':C===RUN?'run':C===CRAWL?'crawl':'walk',W.pose,dt),k=min(1,dt*18);
 legsNow=legsNow?legsNow.map((l,i)=>mix3(l,W.legs[i],k)):W.legs;stepFeet(me.feet,me,D,dt,[],null);placeLegs(me,D,legsNow,0);me.J=solveSkeleton(D,toRigPose(me,window.phoneOut?holdPhone(pose,D):pose,0,0,me.feet));
 game.ball.p=[0,-20,0];if(typeof sb!='undefined')sb.style.display='none';
 if(portal)return;
 if(onSpot||stroll)return;
 const c=cut?null:COURTS.find(c=>GAP.some(g=>hypot(me.x-spotX(c),me.z-c[2]-g)<.5));
 if(!c){spotArmed=true;card.hidden=true}else if(spotArmed){spotZ=me.z>c[2]?GAP[1]:GAP[0];getNext(c)}};
// the purple bubble: see-through from outside, closing up solid around whoever it swallows
const oldPresent=present;
window.doorPortal=(x,z)=>{const B=(dx,y,dz,w,h,d,c,id=6)=>drawObj(cube,[x+dx,y,z+dz],[w,h,d],id,identity3,c);
 for(const k of[-1,1])B(k*.75,1.1,0,.14,2.2,.14,[1,1,1],1);B(0,2.2,0,1.64,.14,.14,[1,1,1],1);B(0,1.05,-.05,1.36,2.1,.03,[.02,.15,.3])};
const pTag=document.body.appendChild(el('div',{textContent:'PARKS',hidden:true,style:'position:fixed;left:0;top:0;z-index:25;pointer-events:none;padding:4px 12px;background:#111c;color:#6ef;border:2px solid #6ef;border-radius:8px;font:800 14px sans-serif'}));
present=(view,dof)=>{const show=game.mode=='mypark'&&PORTAL[0]<900,q=show&&view.project([PORTAL[0],2.6,PORTAL[2]]);pTag.hidden=!q;if(q)pTag.style.transform=`translate(${q[0]}px,${q[1]}px) translate(-50%,-100%)`;
 if(show){obj.use({VP:view.VP,eye:view.eye});window.doorPortal(PORTAL[0],PORTAL[2])}
 oldPresent(view,dof)};
let cut=null;
const hop=el('div',{id:'walkoff',hidden:true});document.body.append(hop);
style.textContent+=`#walkoff{position:fixed;inset:0;z-index:60;pointer-events:none}#walkoff[hidden]{display:none}#walkoff button{pointer-events:auto;position:absolute;left:20%;right:20%;bottom:3vh;padding:16px;border:0;border-radius:30px;background:#e0243a;color:#fff;font:900 18px system-ui}`;
// leaving a shootaround: straight out past the same GOT NEXT spot you stepped on
window.leaveShootaround=()=>{const u=used,c=window.parkCourt();if(!u||!c||u.c[1]!=c[1]||u.c[2]!=c[2])return backToPark();
 const d=side(c[1]);backToPark();camYaw=0;me.place(c[1]+d*9,c[2]+u.z,d*PI/2);spotArmed=false};
window.walkOff=()=>{const[x,z]=off,court=COURTS.find(c=>c[1]==x&&c[2]==z);if(!court)return;const d=Math.sign(last[1]-z)||1;
 backToPark();camYaw=0;me.place(x,z+d*10,d>0?0:PI)};
window.parkCourt=()=>fromPark&&COURTS.find(c=>c[1]==off[0]&&c[2]==off[1]);
window.shootAround=()=>{const c=parkCourt();at=c;window.ghOnline=map+':'+c[0];join('practice');window.net.connect()};
const walkUp=update;
update=dt=>{if(cut&&game.mode!='mypark'){cut=null;hop.hidden=true}
 if(cut){cut.t+=dt;input.x=0;input.y=cut.t<4.6?cut.d:0;if(cut.t>=4.6){cut=null;hop.hidden=true}}
 walkUp(dt);if(cut)card.hidden=true};
const VIEWS=[['Follow'],['Close',4.2,1.2,0],['Shoulder',2.5,1.45,.55],['High',10,2,0,.5],['Wide',13,1.2,0,.12],['Selfie',-3.4,1.25,0]];
let view=0;try{view=(+localStorage.getItem('ghh-walkcam')||0)%VIEWS.length}catch{}
const viewBtn=el('button',{id:'walkcam',type:'button',onclick:()=>{view=(view+1)%VIEWS.length;try{localStorage.setItem('ghh-walkcam',view)}catch{}flash('Camera: '+VIEWS[view][0])}});document.body.append(viewBtn);
style.textContent+=`#walkcam{display:none;position:fixed;z-index:31;right:10px;top:calc(env(safe-area-inset-top,0px) + 232px);padding:7px 12px;border-radius:20px;border:1px solid #fff5;background:#0008;color:#fff;font:600 13px system-ui}body.walk #walkcam{display:block}`;
setInterval(()=>{viewBtn.textContent='🎥 '+VIEWS[view][0]},250);
function walkView(){const[,dist,ly,right,lift=0]=VIEWS[view],bx=sin(camYaw),bz=cos(camYaw),pitch=clamp(camPitch+lift,.05,1.25),flat=dist*cos(pitch),rx=bz*right,rz=-bx*right;
 return{eye:[clamp(me.x+bx*flat+rx,-32.5,32.5),ly+dist*sin(pitch)*(dist<0?-1:1),clamp(me.z+bz*flat+rz,BOUND[2]-2,BOUND[3]+3)],look:[me.x+rx-bx*(dist<0?0:1),ly,me.z+rz-bz*(dist<0?0:1)],shift:[0,0],stiff:14}}
const oldCam=cameraGoal;
cameraGoal=()=>{if(game.mode=='mypark'&&view&&!portal)return walkView();if(game.mode!='mypark'){const g=oldCam();if(!fromPark)return g;const c=cos(camYaw),n=sin(camYaw),x=g.eye[0]-me.x,z=g.eye[2]-me.z,lx=g.look[0]-me.x,lz=g.look[2]-me.z,w=min(1,abs(camYaw));
  return{...g,eye:[me.x+x*c+z*n,g.eye[1]+(camPitch-.36)*5,me.z-x*n+z*c],look:[me.x+(lx*c+lz*n)*(1-w),g.look[1],me.z+(lz*c-lx*n)*(1-w)]}}const bx=sin(camYaw),bz=cos(camYaw),flat=7.6*cos(camPitch);
 return{eye:[clamp(me.x+bx*flat,-32.5,32.5),1.2+7.6*sin(camPitch),clamp(me.z+bz*flat,BOUND[2]-2,BOUND[3]+3)],look:[me.x-bx,1.2,me.z-bz],shift:[0,0],stiff:14}};
// drag the right half of the screen to turn the camera; the left half still walks
let camYaw=0,camPitch=.36,looker=null;
window.parkLook=(yaw,pitch)=>{camYaw+=yaw;camPitch=clamp(camPitch+pitch,.1,1.1)};
const down=canvas.onpointerdown,move=canvas.onpointermove,up=canvas.onpointerup;
canvas.onpointerdown=e=>{if(game.mode=='mypark'&&!selecting&&e.clientX>innerWidth/2){if(!looker){looker={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)}return}down(e)};
canvas.onpointermove=e=>{if(!looker||e.pointerId!==looker.id)return move(e);
 camYaw-=(e.clientX-looker.x)*.009;camPitch=clamp(camPitch+(e.clientY-looker.y)*.005,.1,1.1);looker.x=e.clientX;looker.y=e.clientY};
canvas.onpointerup=canvas.onpointercancel=e=>{if(looker&&e.pointerId===looker.id){looker=null;return}up(e)};
// some courts are turned, so you face and shoot another way; some floors are half and half
const BASE={city:0,night:PI,alps:PI/2},courtAngle=i=>(BASE[map]||0)+[0,PI,PI/2,-PI/2][i%4],isSplit=i=>i%3==1||(!i&&map=='alps');
const ALT=[[.55,.06,.05],[.04,.3,.12],[.26,.07,.45],[.8,.42,.03]];
const spin=(p,a)=>[p[0]*cos(a)+p[2]*sin(a),p[1],p[2]*cos(a)-p[0]*sin(a)];
const turned=(M,a)=>{const m=new Float32Array(M),c=cos(a),n=sin(a);for(let i=0;i<4;i++){m[i]=M[i]*c-M[8+i]*n;m[8+i]=M[i]*n+M[8+i]*c}return m};
window.parkAngle=courtAngle;
const oldWorld=drawWorld;
const moved=(M,x,z,sy=1)=>{const m=new Float32Array(M);for(let i=0;i<4;i++){m[12+i]=M[i]*x+M[8+i]*z+M[12+i];m[4+i]=M[4+i]*sy}return m};
drawWorld=(cam,shadow)=>{const walking=game.mode=='mypark';const home=!walking&&!fromPark;if(!walking&&!fromPark&&!home)return oldWorld(cam,shadow);if(home){const m=MAPS[profile.court]?profile.court:'city';if(map!=m)build(m)}
 const{F,R,U,VP,tn,as,shift,eye}=cam,t=theme,o=walking||home?[0,0]:off;gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,cw,ch);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 for(const u of[gl.TEXTURE2,gl.TEXTURE3]){gl.activeTexture(u);gl.bindTexture(gl.TEXTURE_2D,null)}gl.bindVertexArray(null);
 const th0=walking?0:courtAngle(max(0,COURTS.findIndex(c=>c[1]==o[0]&&c[2]==o[1]))),WVP=turned(VP,-th0),weye=spin(eye,th0);
 sky.use({beach:t.beach?1:0,F:spin(add(add(F,R,-shift[0]*tn*as),U,-shift[1]*tn),th0),R:spin(mul(R,tn*as),th0),U:spin(mul(U,tn),th0)});gl.drawArrays(gl.TRIANGLES,0,3);cityEye=weye;
 if(t.pano)drawPano(WVP,t.pano);;gl.clear(gl.DEPTH_BUFFER_BIT);
 let natLU=null;const use=(x,z,th=0)=>{const M=turned(moved(WVP,x,z),th),local=p=>spin(spin([p[0],p[1],p[2]],th0).map((v,k)=>v-[x,0,z][k]),-th);
  const foot=p=>{const q=local([p[0],0,p[2]]);return[q[0],0,q[2]]};natLU=[M,local(eye)];
  obj.use({VP:M,eye:local(eye),ball:local(shadow.ball),pl:foot(shadow.a),pl2:foot(shadow.b),floorA:t.floorA,floorB:t.floorB,paint:t.paint,floorType:t.floorType,split:0,alt:[0,0,0]})};
 const scene=()=>{window.drawProps?.();for(const q of L){if(q.nat){natDraw(q,natLU);continue}obj.use({style:q.style});drawObj(q.m,q.p,q.S,q.id,identity3,q.col)}};
 use(-o[0],-o[1]);scene();
 if(map=='city'){obj.use({VP:moved(WVP,-o[0],-o[1]),eye:[weye[0]+o[0],weye[1],weye[2]+o[1]],floorA:[.06,.15,.025],floorB:[.15,.29,.05],floorType:3,style:0});drawObj(cube,[0,-.25,22],[150,.2,150],0)}
 if(map=='night'){obj.use({VP:moved(WVP,-o[0],-o[1]),eye:[weye[0]+o[0],weye[1],weye[2]+o[1]],floorA:[.55,.44,.29],floorB:[.66,.54,.37],floorType:3.5,style:0});drawObj(cube,[0,-.25,10],[120,.2,130],0)}
 for(const[i,[,x,z]]of COURTS.entries()){use(x-o[0],z-o[1],courtAngle(i));obj.use({style:0,split:isSplit(i)?1:0,alt:ALT[i%4]});drawObj(cube,[0,-.1,0],[15,.2,16],0);
  drawObj(cube,[0,1.6,-6.9],[.18,3.2,.18],5);drawObj(cube,[0,3.2,-6.68],[.14,.14,.45],5);drawObj(cube,[0,3.45,-6.45],[1.8,1.1,.1],3);
  if(x!==o[0]||z!==o[1]||walking)drawObj(rim,hoop,[1,1,1],1,identity3);
  if(walking)for(const g of GAP){drawObj(cyl,[side(x)*SPOT,.012,g],[.6,.012,.6],7,identity3,[1,.82,.25]);drawObj(cyl,[side(x)*SPOT,.02,g],[.47,.012,.47],6,identity3,[.05,.05,.08])}}
 use(0,0);spotTags(cam)};
const oldPlayer=updatePlayer;updatePlayer=dt=>{if(!fromPark)return oldPlayer(dt);const x=input.x,y=input.y,c=cos(camYaw),n=sin(camYaw);input.x=x*c+y*n;input.y=y*c-x*n;oldPlayer(dt);input.x=x;input.y=y};
window.parkInfo=()=>({map,off:fromPark?off:[0,0]});
window.parkPose=(a,dt)=>{const D=a.character.dims,sp=hypot(a.vx,a.vz),C=sp<.25?IDLE:sp>3.4?RUN:WALK;a.phase=(a.phase+(C===IDLE?dt/IDLE.dur:sp*dt/(C.stride*(D.legU+D.legL))))%1;
 const W=C===RUN?runFrame(D,a.phase):clipFrame(C,D,a.phase),pose=a.blender.apply(C===IDLE?'idle':C===RUN?'run':'walk',W.pose,dt);stepFeet(a.feet,a,D,dt,[],null);placeLegs(a,D,W.legs,0);const J=solveSkeleton(D,toRigPose(a,a.phone?holdPhone(pose,D):pose,0,0,a.feet));a.hands=J.hands;return J.bones};
// right hand up with the phone, eyes on it; legs and body keep the walk or idle clip
function holdPhone(p,D){const b=p.b.slice(),k=D.k;b[7]=.34;return{...p,b,h:[{w:[D.shoulderX+.04*k+(b[1]||0),D.top-.34*k-b[0],.38*k+(b[2]||0)],f:norm([.18,.45,.88]),n:norm([.2,.75,-.6]),pole:[-1,-.75,-.2]},p.h[1]]}}
// main menu tile
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();play('mypark')}},el('b',{textContent:'My Park'}),el('span',{textContent:'Walk the park, play, and portal to other maps'}));
tile.style.setProperty('--hue','#ff7a2f');$('carousel').prepend(tile);
// Park clothing store: walk through the door, fade, shop grid.
addEventListener('DOMContentLoaded',()=>{
let front=0,sign,open=false,armed=true;const base=build,tags=spotTags;
build=id=>{base(id);front=BOUND[3]+3;BOUND[3]=front+2;window.shopFront=front;window.parkApi.P.splice(0,3,10.5,2.5,front-.5);
 const wood=[.45,.27,.13],red=[.42,.06,.08],dark=[.08,.07,.07];
 box([0,-.04,front+2.5],[15,.1,7],[.62,.5,.36]);box([0,2.5,front+5.8],[15,5,.3],wood);box([0,4.7,front+2.8],[15,.3,6.4],dark);box([0,4.3,front-.3],[15.4,1.5,.4],red);
 for(const x of[-7.4,-2.6,2.6,7.4])box([x,1.8,front],[.45,3.6,.45],red);
 for(const x of[-7.4,7.4])box([x,2.5,front+3],[.3,5,5.8],wood);
 const cols=[[.8,.1,.15],[.1,.45,.25],[.95,.75,.1],[.15,.25,.7],[.9,.9,.9],[.5,.15,.6]];
 for(let i=0;i<18;i++){const x=-6.6+i*.78;for(const y of[1.5,3])box([x,y,front+5.55],[.55,.75,.08],cols[(i+y*2)%6|0])}
 for(const x of[-5,5]){box([x,.45,front+2],[2.4,.9,1],dark);for(let i=0;i<4;i++)box([x-.8+i*.55,1.05,front+2],[.42,.25,.6],cols[i])
  box([x,1.45,front+.7],[.6,.8,.3],cols[x>0?0:3]);box([x,.6,front+.7],[.45,.9,.25],dark);ball([x,2.1,front+.7],.2,[.7,.6,.5])}
 for(let x=-6;x<=6;x+=2)ball([x,4.45,front+1.5],.12,[1,.95,.8]);L=L.filter(o=>!(o.nat=='palm'&&abs(o.p[0])<9&&o.p[2]>front-2&&o.p[2]<front+8))};
const css=document.head.appendChild(document.createElement('style'));
css.textContent=`#dsign{position:fixed;left:0;top:0;z-index:1;color:#fff;font:900 20px 'Big Shoulders Display';text-align:center;pointer-events:none;letter-spacing:2px}
#fade{position:fixed;inset:0;z-index:60;background:#000;opacity:0;pointer-events:none;transition:opacity .6s}
#shop{position:fixed;inset:0;z-index:50;display:flex;background:linear-gradient(90deg,#8a5a36,#c89a6c);color:#fff;font:800 11px system-ui;padding:calc(env(safe-area-inset-top,0px) + 8px) 0 env(safe-area-inset-bottom,0px)}
#shop canvas{position:static!important;inset:auto;max-width:100%}
#shop .l{width:62%;flex:none;min-width:0;display:flex;flex-direction:column;margin-left:6px;background:#15161a}#shop h3{margin:0;padding:10px;background:#0b1244;font-size:15px}
#shop .g{flex:1;overflow:auto;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));align-content:start;grid-auto-rows:max-content;gap:2px;touch-action:pan-y}
#shop .c{min-width:0;overflow:hidden;background:#222429;border:3px solid #222429;color:#fff;padding:0;font:inherit;min-height:104px;display:flex;flex-direction:column;justify-content:flex-end}#shop .c.on{border-color:#ffe81a}
#shop .c canvas{width:100%;height:96px;object-fit:contain}#shop .c span{background:#fff;color:#111;padding:4px}#shop .c b{padding:4px;color:#d8ff4a}#shop .c.on b{background:#ffe81a;color:#000}
#shop .r{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center}#shop .r canvas{width:100%;flex:1;min-height:0;object-fit:contain}#shop .v{background:#0b1244;padding:6px 10px;border-radius:6px}`;
const fade=document.body.appendChild(el('div',{id:'fade'}));sign=document.body.appendChild(el('div',{id:'dsign',innerHTML:'SHOP',hidden:true}));
// front view painter: draws the real 3D meshes (farthest triangles first)
function paint(cv,layers){const x=cv.getContext('2d'),T=[];let lo=[9,9],hi=[-9,-9];x.clearRect(0,0,cv.width,cv.height);
 const cr=Math.cos(cv.rot||0),sr=Math.sin(cv.rot||0);
 for(const{m,col,hide,sample}of layers){if(!m)continue;const v=m.v.slice();for(let o=0;o<v.length;o+=32)for(const k of[0,3]){const a=v[o+k],b=v[o+k+2];v[o+k]=a*cr+b*sr;v[o+k+2]=b*cr-a*sr}for(let i=0;i<m.ix.length;i+=3){const t=[0,1,2].map(j=>m.ix[i+j]*32);if(hide&&hide>>Math.round(v[t[0]+9])&1)continue;
   const pts=t.map(o=>[v[o],v[o+1]]);for(const p of pts)for(const k of[0,1]){lo[k]=min(lo[k],p[k]);hi[k]=max(hi[k],p[k])}
   T.push([(v[t[0]+2]+v[t[1]+2]+v[t[2]+2])/3,pts,sample?sample(m.v,t):col,.45+.55*abs(v[t[0]+5])])}}
 const S=.92*min(cv.width/(hi[0]-lo[0]),cv.height/(hi[1]-lo[1])),cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2;
 for(const[,p,c,l]of T.sort((a,b)=>a[0]-b[0])){x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](cv.width/2+(q[0]-cx)*S,cv.height/2-(q[1]-cy)*S));x.closePath();x.fillStyle=x.strokeStyle=`rgb(${[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)*l|0)})`;x.fill();x.stroke()}}
function wear(p){const D=me.character.dims,out=[];let hide=0;
 for(const s of['socks','bottom','top','shoes','sleeve','head','extra']){const id=p[s];if(!id||id=='none')continue;const g=garment(D,s,id,p);hide|=g.hide;const it=DATA.clothing[s][id],col=me.profile.colors[id]?.[0]||it.colors?.[0]||'#888888';out.push({m:g.mesh,col,sample:it.drip&&DripArt.sampler(id,me.profile.colors[id]||it.colors,D)})}
 const skin=me.profile.look.skin;return[{m:bodyMesh(D),col:skin,hide},{m:headMesh(D),col:skin},{m:hairMesh(D,me.profile.look.hair),col:me.profile.look.hairColor},...out]}
const NAMES={top:'TOPS',bottom:'BOTTOMS',shoes:'KICKS',socks:'SOCKS',head:'HEADWEAR',sleeve:'SLEEVES',extra:'EXTRAS'};
const DRIPS={tee:'T-SHIRTS',hoodie:'HOODIES',jacket:'JACKETS',shirt:'SHIRTS',jeans:'JEANS',shoe:'SNEAKERS'},PER=12,dripSlot=c=>c=='jeans'?'bottom':c=='shoe'?'shoes':'top';
let jobs=[];const pump=()=>{const j=jobs.shift();if(!j)return;j();requestAnimationFrame(pump)},later=f=>{if(!jobs.length)requestAnimationFrame(pump);jobs.push(f)};
function shop(sec,pick,page){const p=me.profile,box_=document.getElementById('shop')||document.body.appendChild(el('div',{id:'shop'})),grid=el('div',{className:'g'}),you=el('canvas',{width:300,height:760});
 const drip=sec in DRIPS,slot=drip?dripSlot(sec):sec,all=drip?DRIP.list.filter(i=>i.cat==sec):[];
 grid.style.setProperty('--n',slot?2:3);pick??=slot&&p.equipped[slot];
 if(drip&&page==null)page=max(0,Math.floor(all.findIndex(i=>i.id==pick)/PER));
 const pages=Math.ceil(all.length/PER);
 const out=()=>{jobs=[];box_.remove();open=false;me.place(0,front-3,PI)};jobs=[];
 const tile=(title,onclick,draw)=>{const th=el('canvas',{width:160,height:160});grid.append(el('button',{type:'button',className:'c',onclick},th,el('span',{textContent:title}),el('b',{textContent:'Enter'})));later(()=>draw(th))};
 if(!slot){for(const[c,title]of Object.entries(DRIPS))tile(title+' · 100',()=>shop(c),th=>DripArt.thumb(th,DRIP.list.find(i=>i.cat==c&&i.design==1)));
  for(const s of Object.keys(NAMES))if(DATA.clothing[s]){const id=Object.keys(DATA.clothing[s]).find(k=>k!='none'&&!DATA.clothing[s][k].drip);
   tile('CLASSIC '+NAMES[s],()=>shop(s),th=>id&&paint(th,[{m:garment(me.character.dims,s,id,p.equipped).mesh,col:p.colors[id]?.[0]||DATA.clothing[s][id].colors?.[0]||'#888888'}]))}}
 const entries=drip?all.slice(page*PER,(page+1)*PER).map(i=>[i.id,DATA.clothing[slot][i.id]]):slot?Object.entries(DATA.clothing[slot]).filter(([i,x])=>!x.drip):[];
 for(const[id,it]of entries){const own=!it.price||p.owned.includes(id),th=el('canvas',{width:160,height:160});
  const c=el('button',{type:'button',className:'c'+(pick==id?' on':''),onclick:()=>{if(pick!=id)return shop(sec,id,page);if(!own){if(p.vc<it.price){flash('Not enough VC');return}p.vc-=it.price;p.owned.push(id)}p.equipped[slot]=id;me.character.build(p);saveProfile();shop(sec,id,page)}},
   th,el('span',{textContent:it.name}),el('b',{textContent:p.equipped[slot]==id?'Equipped':!own?'🪙 '+it.price:pick==id?'Tap to equip':'Owned'}));
  if(id!='none')later(()=>it.drip?DripArt.thumb(th,DRIP.items[id],p.colors[id]):paint(th,[{m:garment(me.character.dims,slot,id,p.equipped).mesh,col:p.colors[id]?.[0]||it.colors?.[0]||'#888888'}]));grid.append(c)}
 if(DRIP.items[pick])p.colors[pick]||=[...DRIP.items[pick].colors];
 const turn=d=>{shop(sec,pick,(page+d+pages)%pages)},pager=drip&&el('div',{style:'display:flex;justify-content:space-between;align-items:center;padding:4px'},btn('‹ Prev',()=>turn(-1)),el('span',{textContent:`Page ${page+1} of ${pages}`}),btn('Next ›',()=>turn(1)));
 const repaint=()=>{saveProfile();me.character.build(p);paint(you,wear({...p.equipped,...(slot?{[slot]:pick}:{})}))},
  color=(label,value,set)=>el('label',{style:'display:flex;flex-direction:column;align-items:center;gap:2px'},el('input',{type:'color',value,style:'width:40px;height:32px',oninput:e=>{set(e.target.value);repaint()}}),label),
  it_=slot&&DATA.clothing[slot][pick],bar=el('div',{style:'display:flex;justify-content:space-around;padding:6px'},color('Skin',p.look.skin,v=>p.look.skin=v));
 if(p.colors[pick]&&(!it_.price||p.owned.includes(pick)))bar.append(...p.colors[pick].map((c,i)=>color(['Main','Trim','Accent'][i],c,v=>p.colors[pick][i]=v)));
 box_.replaceChildren(el('div',{className:'l'},el('h3',{textContent:drip?DRIPS[sec]:slot?'CLASSIC '+NAMES[slot]:'SHOP'}),grid,...(drip?[pager]:[]),bar,btn('Back',slot?()=>shop():out)),el('div',{className:'r'},el('div',{className:'v',textContent:'🪙 '+p.vc+' VC'}),you));
 const worn={...p.equipped,...(slot?{[slot]:pick}:{})},draw=()=>paint(you,wear(worn)),chip=(v,label,set)=>el('input',{type:'color',value:v,'aria-label':label,style:'width:34px;height:34px;padding:0;border:0',oninput:e=>{set(e.target.value);saveProfile();draw()},onchange:()=>me.character.build(p)});
 let dx=null;you.style.touchAction='none';you.onpointerdown=e=>{dx=e.clientX;you.setPointerCapture(e.pointerId)};you.onpointermove=e=>{if(dx===null)return;you.rot=(you.rot||0)+(e.clientX-dx)*.015;dx=e.clientX;draw()};you.onpointerup=you.onpointercancel=()=>dx=null;
 draw()}
spotTags=cam=>{tags(cam);const walk=game.mode=='mypark'&&!selecting,q=walk&&hypot(me.x,me.z-front)<30&&cam.project([0,4.4,front-.6]);sign.hidden=!q||open;if(q)sign.style.transform=`translate(${q[0]}px,${q[1]}px) translate(-50%,-50%)`;
 if(!walk||open)return;const inside=abs(me.x)<2.4&&me.z>front+.3;if(!inside){armed=true;return}
 if(armed){armed=false;open=true;fade.style.opacity=1;setTimeout(()=>{shop();setTimeout(()=>fade.style.opacity=0,500)},900)}};
});
window.parkApi={get L(){return L},get C(){return COURTS},set C(v){COURTS=v},get B(){return BOUND},P:PORTAL,get map(){return map},get camYaw(){return camYaw},set camYaw(v){camYaw=v}};
})();

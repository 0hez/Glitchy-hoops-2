'use strict';
// Motion Pause: freeze the game, pose a body part, publish it for everyone. Edits are saved per move.
(()=>{
let poses={},draft=null,key='',part='rArm';try{key=localStorage.getItem('ghh.adminKey')||''}catch{}
const meta=new WeakMap(),actors=new WeakMap();
let mine={},dirty=false,held={x:0,y:0};try{mine=(key&&JSON.parse(localStorage.getItem('ghh.poses')))||{}}catch{}
const keep=()=>{try{localStorage.setItem('ghh.poses',JSON.stringify(mine))}catch{}};
const load=()=>fetch('/api/poses',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{poses={...(d||poses),...mine}}).catch(()=>{});
poses={...mine};load();setInterval(load,15000);
function moveOf(A){
 if(A===me){const c=game.celebrate,d=game.drive;
  if(c&&!c.wait)return'celebration '+c.kind;
  if(d)return d.kind=='dunk'?'dunk '+d.style:'layup '+(d.pkg??'classic');
  if(game.phase=='shot')return'jumpshot';
  const H=game.handler;if(game.mode!='menu'&&game.phase=='dribble'&&H.name!='cycle')return'dribble '+H.name+(H.hand>0?' (side 1)':' (side 2)');
  if(game.mode!='menu'&&game.mode!='mypark'&&game.phase=='dribble'&&Math.hypot(A.vx,A.vz)>=.3)return'running with ball'+(H.hand>0?' (side 1)':' (side 2)')}
 const v=Math.hypot(A.vx||0,A.vz||0);return v<.3?'standing':v<2.5?'walking':'running'}
// one-shot moves are edited per frame; standing, walking and running are edited as a whole loop
const timed=m=>!/^(standing|walking|running)$/.test(m);
const timeOf=(A,m)=>!timed(m)||A!==me?0:m.startsWith('celebration')?game.celebrate.t:/^dribble|with ball/.test(m)?game.handler.t:game.drive?game.drive.u:game.shot.u;
// an edit now covers the whole move; span is only for edits saved the old way, one frame at a time
const saved=(m,at)=>timed(m)?(poses[m]?.k?.find(k=>k.full)||poses[m]?.k?.find(near(m,at)))?.parts:poses[m];
const span=m=>m.startsWith('celebration')?.25:m.startsWith('dribble')?.22:.1; // running with ball uses .1 // how much of the move around the paused frame changes
const near=(m,at)=>k=>Math.abs(k.at-at)<span(m);
function editsFor(m,u){const mine=draft&&draft.move==m;
 if(!timed(m))return(mine?draft.parts:poses[m])||{};
 if(mine&&dirty)return draft.parts;
 const keys=poses[m]?.k||[],full=keys.find(k=>k.full);if(full)return full.parts;
 const hit=keys.filter(near(m,u)).map(k=>{const t=1-Math.abs(k.at-u)/span(m);return[k.parts,t*t*(3-2*t)]}),total=Math.max(1,hit.reduce((s,h)=>s+h[1],0)),out={};
 for(const[parts,w]of hit)for(const p in parts){out[p]??={};for(const k in parts[p])out[p][k]=(out[p][k]||0)+parts[p][k]*w/total}
 return out}
function apply(q,E){
 const o={...q,arms:q.arms.map(a=>({...a})),feet:q.feet.map(f=>({...f}))},R=actorRight(q.yaw),F=actorFwd(q.yaw);
 const shift=(p,s,e)=>add(add(add(p,R,s*(e.x||0)),[0,e.y||0,0]),F,e.z||0);
 ['rArm','lArm'].forEach((n,i)=>{const e=E[n]||{},h=E[n[0]+'Hand']||{},a=o.arms[i],s=i?-1:1;if(!E[n]&&!E[n[0]+'Hand'])return;
  a.wrist=shift(shift(a.wrist,s,e),s,h);
  if(e.bend||e.ex||e.ez){const p=a.pole||[i?1:-1,-.45,-.6];a.pole=[p[0]-s*(e.ex||0),p[1]+(e.bend||0),p[2]+(e.ez||0)]}
  const turn=(axis,ang)=>{if(!ang)return;const M=axisAngle(axis,ang);a.finger=rot(M,a.finger);a.palm=rot(M,a.palm)};
  turn(R,h.rx);turn([0,1,0],(h.ry||0)*s);turn(norm(a.finger),((h.rz||0)+(e.turn||0))*s)});
 ['rLeg','lLeg'].forEach((n,i)=>{const e=E[n],t=E[n[0]+'Foot'],f=o.feet[i],s=i?-1:1;if(e){f.p=shift(f.p,s,e);f.kx=-s*(e.kx||0);f.ky=e.ky||0;f.kz=e.kz||0;f.pitch=(f.pitch||0)+(e.bend||0)}
  if(t){f.p=shift(f.p,s,t);f.pitch=(f.pitch||0)+(t.rx||0);f.yaw=-s*(t.ry||0);f.roll=s*(t.rz||0)}});
 const h=E.head,t=E.body;
 if(h){o.headYaw+=h.x||0;o.headPitch+=h.y||0;o.headRoll=h.rz||0}
 if(t){o.roll+=t.x||0;o.hip-=t.y||0;o.lean+=t.z||0;o.twist+=t.turn||0;o.shift-=t.sx||0;o.fz+=t.sz||0}
 return o}
// whole body: move or tip the finished skeleton as one piece around the hips
function whole(J,q,e){if(!e)return J;const c=J.pelvis,R=actorRight(q.yaw),F=actorFwd(q.yaw),U=[0,1,0],M=mmul(axisAngle(U,e.ry||0),mmul(axisAngle(R,e.rx||0),axisAngle(F,e.rz||0)));
 const off=add(add(add([0,0,0],R,e.x||0),U,e.y||0),F,e.z||0),move=p=>add(add(c,rot(M,sub(p,c))),off),b=J.bones;
 for(let i=0;i<b.length;i+=16){for(let k=0;k<12;k+=4)b.set(rot(M,[b[i+k],b[i+k+1],b[i+k+2]]),i+k);b.set(move([b[i+12],b[i+13],b[i+14]]),i+12)}
 for(const k of['neck','head','chest','pelvis'])J[k]=move(J[k]);for(const k of['hands','arms','legs'])J[k]=J[k].map(v=>Array.isArray(v[0])?v.map(move):move(v));return J}
const pose=(D,q,E)=>whole(solve(D,apply(q,E)),q,E.all);
// the ball is edited like a body part. Only where it is drawn moves, never the shot or dribble physics
let ballAt=null,hist=[],grab=false,bi=null,live=null;
window.mpBall=p=>{const b=ballAt,e=b&&(b.held??!/^(flight|loose|pass)$/.test(game.phase))&&game.mode!='menu'&&editsFor(b.move,b.u).ball;if(!e)return p;
 const o=add(add(p,actorRight(b.yaw),e.x||0),actorFwd(b.yaw),e.z||0);o[1]=Math.max(BR,p[1]+(e.y||0));return o};
// remember each of my moves as it plays, so Preview can loop it
const clips={};let cur=null,show_=null,waiting=null;
let away=0,prevT=0;const clock=()=>performance.now()/1000-away;
requestAnimationFrame(function idle(n){requestAnimationFrame(idle);if(prevT)away+=(n-prevT)/1000*(window.GP?1:1-(window.mpSlow||1));prevT=n});
function record_(q,move,u){const t=clock(),last=cur?.frames.at(-1);
 if(!cur||cur.move!=move||t-last.t>1.5){if(cur&&cur.frames.length>3){clips[cur.move]=cur.frames;if(waiting?.move==cur.move){const w=waiting;waiting=null;setTimeout(()=>{window.GP=true;edit(w.move,w.at);play();show()},0)}}cur={move,frames:[]}}
 const f={q:structuredClone(q),u,t},x=me.x,z=me.z,at=()=>[game.ball.p[0]-x,game.ball.p[1],game.ball.p[2]-z];f.ball=at();queueMicrotask(()=>{f.ball=at()});
 cur.frames.push(f);if(cur.frames.length>1200)cur.frames.shift()}
// switch the sliders to the frame the preview is frozen on
function pick(at){commit();if(!timed(draft.move))return;draft.at=at;draft.parts=structuredClone(saved(draft.move,at)||{});last=JSON.stringify(draft.parts);show()}
function stop(){if(!show_)return;cancelAnimationFrame(show_.id);me.J=show_.J;game.ball.p=show_.ball;ballAt=show_.at;window.mpAim=null;show_=null}
function play(){const m=draft.move,loop=!timed(m)||m.startsWith('running with'),frames=loop?(cur?.move==m?cur.frames:clips[m]):clips[m];
 // a move paused halfway has to finish once before it can be replayed
 if(!frames||frames.length<4){if(loop)return flash('Resume, do it for a second, then pause again','#ffd23f');commit();waiting={move:m,at:draft.at};draft=null;panel.hidden=true;window.GP=false;flash('Finishing the move, then previewing','#ffd23f');return}
 const F=frames.slice(loop?-300:0),a=F[0],z=F.at(-1),dur=Math.max(.2,z.t-a.t),speed=m.startsWith('running')?2.5:m.startsWith('walking')?1.2:0,home=[me.x,me.z];
 show_={J:me.J,ball:game.ball.p,at:ballAt,id:0,paused:false,t:0,prev:performance.now()/1000,u:0,
  hold(){if(this.paused)return;this.paused=true;pick(this.u)},
  go(){commit();this.paused=false},
  seek(w){const f=closest(F,w);this.paused=true;this.t=f.t-a.t;this.f=f;this.u=f.u;pick(f.u)},
  nudge(dir=1){this.hold();const P=loop?dur:dur+.4;this.t=((this.t+dir/30)%P+P)%P;const at=a.t+this.t,f=F.find(x=>x.t>=at)||z;pick(f.u)}};window.mpAim=[...me.J.pelvis];
 const tick=()=>{if(!draft)return stop();const real=performance.now()/1000;if(!show_.paused)show_.t+=(real-show_.prev)*(window.mpSlow||1);show_.prev=real;const now=show_.t;const at=a.t+now%(loop?dur:dur+.4);let f=F.find(x=>x.t>=at)||z;
  // running and walking travel a line of about 3.5 feet, then start over
  const there=/^(layup|dunk) /.test(m);if(there)window.mpAim=null;
  const line=loop&&speed?(now*speed)%1.07-.53:0,base=loop?f.q:a.q,dx=there?0:home[0]+Math.sin(f.q.yaw)*line-base.x,dz=there?0:home[1]+Math.cos(f.q.yaw)*line-base.z,q=structuredClone(f.q);
  q.x+=dx;q.z+=dz;for(const p of[...q.arms.map(x=>x.wrist),...q.feet.map(x=>x.p)]){p[0]+=dx;p[2]+=dz}
  show_.u=f.u;show_.f=f;ballAt={move:m,u:f.u,yaw:q.yaw,held:true};me.J=pose(me.character.dims,q,editsFor(m,f.u));game.ball.p=[f.ball[0]+f.q.x+dx,f.ball[1],f.ball[2]+f.q.z+dz];show_.id=requestAnimationFrame(tick)};tick()}
const rig=toRigPose;toRigPose=(A,...r)=>{const q=rig(A,...r);actors.set(q,A);return q};
const solve=solveSkeleton;solveSkeleton=(D,q)=>{const A=actors.get(q);if(!A)return solve(D,q);
 const move=moveOf(A),u=timeOf(A,move);if(A===me){ballAt={move,u,yaw:q.yaw};if(grab)away-=1/30;
  if(!window.GP||grab)record_(q,move,u);
  if(!window.GP||grab){const f={q:structuredClone(q),move,u,t:clock(),ball:[...game.ball.p],held:!/^(flight|loose|pass)$/.test(game.phase)};
   grab=false;hist.push(f);if(hist.length>1200)hist.shift();queueMicrotask(()=>{f.ball=[...game.ball.p];f.held=!/^(flight|loose|pass)$/.test(game.phase)})}}
 const J=pose(D,q,editsFor(move,u));meta.set(J.bones,{D,q,move,u});return J};
// while paused, redraw from the untouched pose so slider changes show instantly
const hook=c=>{if(c.mp)return;c.mp=1;const draw=c.draw;c.draw=function(cam,bones,tint){const m=window.GP&&meta.get(bones);
 if(m){m.out??={};const E=editsFor(m.move,m.u),s=JSON.stringify(E);if(m.out.s!==s)m.out={s,b:pose(m.D,m.q,E).bones};return draw.call(this,cam,m.out.b,tint)}
 return draw.call(this,cam,bones,tint)}};
document.head.insertAdjacentHTML('beforeend','<style>#mpb{position:fixed;top:calc(env(safe-area-inset-top) + 64px);right:8px;z-index:2147483600;touch-action:none}#mpp{position:fixed;left:0;right:0;bottom:0;z-index:2147483600;background:#111e;color:#fff;padding:10px 12px calc(env(safe-area-inset-bottom) + 10px);max-height:33%;overflow:auto;font:14px sans-serif;touch-action:pan-y}#mpb button,#mpp button{padding:7px 10px;margin:2px;border:0;border-radius:8px;background:#333;color:#fff;font-weight:700}#mpb button,#mpp button.on{background:#e8760c}#mpp input{width:100%;margin:2px 0}#mpp .row{display:flex;overflow-x:auto;white-space:nowrap;flex-shrink:0}#mpt{position:fixed;top:calc(env(safe-area-inset-top) + 16px);left:50%;transform:translateX(-50%);z-index:2147483600;background:#111e;padding:10px 16px;border-radius:10px;font:700 14px sans-serif;white-space:nowrap;pointer-events:none}#mpp .g{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="mpb"><button>⏸ motionPause</button></div><div id="mpp" hidden></div><div id="mpt" hidden></div>');
const bar=$('mpb'),panel=$('mpp');
const parts={all:'Whole body',body:'Torso',head:'Head',rHand:'R hand',lHand:'L hand',rArm:'R arm',lArm:'L arm',rLeg:'R leg',lLeg:'L leg',rFoot:'R foot',lFoot:'L foot',ball:'Ball'};
const move3={x:'Side',y:'Down / up',z:'Back / front'},turn3={rx:'Tip up / down',ry:'Turn',rz:'Roll'};
const labels=p=>p=='ball'?move3:p=='all'?{...move3,...turn3}:p=='head'?{x:'Turn',y:'Nod',rz:'Tilt'}:p=='body'?{x:'Side tilt',y:'Crouch',z:'Lean',turn:'Twist',sx:'Slide side',sz:'Slide front'}:
 /Hand|Foot/.test(p)?{...move3,...turn3}:p.endsWith('Arm')?{...move3,ex:'Elbow out',bend:'Elbow up',ez:'Elbow front',turn:'Forearm twist'}:{...move3,kx:'Knee out',ky:'Knee up',kz:'Knee front',bend:'Toe'};
let past=[],future=[],last='{}',histMove='';
// each change remembers the frame it was made on, so Undo and Redo can go back there
const where=()=>{const f=show_?show_.f:bi!==null?hist[bi]:hist.at(-1);return f?{t:f.t,u:f.u}:null};
const closest=(list,w)=>{const by=k=>list.reduce((b,f)=>Math.abs(f[k]-w[k])<Math.abs(b[k]-w[k])?f:b,list[0]),f=by('t');return f&&Math.abs(f.t-w.t)<.1?f:by('u')};
const record=()=>{past.push({parts:last,at:where()});last=JSON.stringify(draft.parts);future=[];dirty=true};
function travel(from,to,word){if(!from.length)return say('Nothing to '+word.toLowerCase(),'#ffd23f');const step=from.pop();to.push({parts:last,at:step.at});last=step.parts;draft.parts=JSON.parse(last);dirty=true;commit();if(step.at)jump(step.at);show();say(word+' done','#7CFC00')}
let sayT=0;function say(text,color){const t=$('mpt');t.textContent=text;t.style.color=color;t.hidden=false;clearTimeout(sayT);sayT=setTimeout(()=>t.hidden=true,2500)}
function open(){waiting=null;const m=moveOf(me);edit(m,timeOf(me,m))}
// keep the sliders' result on this move
function commit(){if(!draft||!dirty)return;const m=draft.move,has=Object.keys(draft.parts).length;
 const entry=timed(m)?{k:has?[{at:draft.at,parts:draft.parts,full:true}]:[]}:draft.parts;
 poses[m]=mine[m]=entry;keep();dirty=false}
async function publish(){if(!Object.keys(mine).length)return say('No new edits to send','#ffd23f');key||=prompt('Admin key (needed to show everyone)')||'';
 if(!key)return say('Saved on this phone only','#ffd23f');
 say('Sending…','#fff');
 for(const[m,entry]of Object.entries(mine)){const r=await fetch('/api/poses',{method:'POST',headers:{'x-admin-key':encodeURIComponent(key)},body:JSON.stringify({move:m,parts:entry})}).catch(()=>null);
  if(!r?.ok){if(r?.status==403){key='';try{localStorage.removeItem('ghh.adminKey')}catch{}}return say(r?.status==403?'Wrong admin key':'Saved here, but the server did not take it','#ff5555')}
  delete mine[m];keep()}
 say('Updates are live for everyone','#7CFC00')}
// play forward a few ticks, then freeze again
function step(){stop();commit();draft=null;for(let i=0;i<4;i++){Object.assign(input,held);grab=i==3;update(1/120)}grab=false;open()}
// back frame / next frame through the frames already played
function edit(m,at){if(m!=histMove){past=[];future=[];histMove=m}draft={move:m,at,parts:structuredClone(saved(m,at)||{})};dirty=false;last=JSON.stringify(draft.parts);show()}
function leave(){if(bi===null)return;me.J=live.J;game.ball.p=live.ball;ballAt=live.at;bi=null}
function scrub(dir){if(!hist.length||(bi===null&&dir>0))return;commit();
 if(bi===null){live={J:me.J,ball:game.ball.p,at:ballAt,move:draft.move,u:draft.at};bi=hist.length-1}
 const t=hist[bi].t+dir/30;do bi+=dir;while(hist[bi]&&(hist[bi].t-t)*dir<-.004);
 if(bi>=hist.length-1){const{move,u}=live;leave();return edit(move,u)}
 bi=Math.max(0,bi);showFrame()}
function jump(w){if(show_)return show_.seek(w);
 const f=closest(hist.filter(f=>f.move==draft.move),w);if(!f)return;const i=hist.indexOf(f);
 if(bi===null){if(i==hist.length-1)return;live={J:me.J,ball:game.ball.p,at:ballAt,move:draft.move,u:draft.at}}
 bi=i;if(i==hist.length-1){const{move,u}=live;leave();return edit(move,u)}showFrame()}
function showFrame(){const f=hist[bi],E=(edit(f.move,f.u),editsFor(f.move,f.u));
 me.J=pose(me.character.dims,f.q,E);meta.set(me.J.bones,{D:me.character.dims,q:f.q,move:f.move,u:f.u});
 game.ball.p=[...f.ball];ballAt={move:f.move,u:f.u,yaw:f.q.yaw,held:f.held}}
function close(){stop();leave();waiting=null;commit();window.GP=false;draft=null;histMove='';panel.hidden=true;input.x=input.y=0;input.shoot=false}
function show(){panel.hidden=false;const e=draft.parts[part]||{},top=panel.scrollTop;
 panel.innerHTML=`<b>Editing: ${draft.move}${timed(draft.move)?' (whole move)':''}</b><div class="row"><button data-a="undo">↶ Undo</button><button data-a="redo">↷ Redo</button><button data-a="play">${show_?'■ Stop':'▶ Preview'}</button>${show_?`<button data-a="hold">${show_.paused?'▶ Play':'⏸ Hold frame'}</button>`:''}<button data-a="back">◀ Back frame</button><button data-a="step">Next frame ▶</button><button data-a="slow" class="${window.mpSlow<1?'on':''}">🐢 Slow ${window.mpSlow<1?'on':'off'}</button><button data-a="close">Resume</button><button data-a="live">✅ Go live</button></div><div class="row">${Object.entries(parts).map(([k,n])=>`<button data-p="${k}" class="${k==part?'on':''}">${n}</button>`).join('')}</div><div class="g">`+
 Object.entries(labels(part)).map(([k,n])=>{const max=/^(r[xyz]|turn)$/.test(k)?3.14:k[0]=='k'||k[0]=='e'?1.5:.6;return`<label>${n}<input type="range" data-k="${k}" min="${-max}" max="${max}" step=".02" value="${e[k]||0}"></label>`}).join('')+'</div><button data-a="reset">Reset this part</button>';panel.scrollTop=top}
// pointerdown, so it works while another finger is still on the stick
bar.firstChild.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(draft)return close();held={x:input.x,y:input.y};window.GP=true;open()};
panel.onchange=record;
panel.oninput=e=>{const k=e.target.dataset.k;if(k){(draft.parts[part]??={})[k]=+e.target.value;dirty=true}};
panel.onclick=e=>{const{p,a}=e.target.dataset;
 if(p){part=p;show()}
 if(a=='reset'){delete draft.parts[part];record();show()}
 if(a=='undo')travel(past,future,'Undo');
 if(a=='redo')travel(future,past,'Redo');
 if(a=='back'){if(show_){show_.nudge(-1);show()}else scrub(-1)}
 if(a=='step'){if(show_){show_.nudge();show()}else if(bi!==null)scrub(1);else step()}
 if(a=='hold'){show_.paused?show_.go():show_.hold();show()}
 if(a=='play'){if(show_)stop();else{leave();play()}if(draft)show()}
 if(a=='slow'){window.mpSlow=window.mpSlow<1?1:.25;show();say(window.mpSlow<1?'Slow mode on':'Slow mode off','#7CFC00')}
 if(a=='close')close();
 if(a=='live'){commit();publish()}};
// the game's own II Pause button freezes play while its buttons or settings are open
let paused=false;
addEventListener('click',e=>{if(e.target.closest?.('button')?.textContent=='II Pause'){paused=true;window.GP=true}},true);
setInterval(()=>{if(paused&&!document.querySelector('.box,.k2')){paused=false;if(!draft)window.GP=false}},100);
// admin only: open the site with #admin on the end once per phone and enter the key
async function unlock(){if(location.hash!='#admin')return;history.replaceState(null,'',location.pathname+location.search);
 const k=prompt('Admin key')||'';if(!k)return;
 const r=await fetch('/api/poses',{method:'POST',headers:{'x-admin-key':encodeURIComponent(k)},body:'{"check":true}'}).catch(()=>null);
 if(!r?.ok)return alert(r?.status==403?'Wrong admin key':'Could not reach the server');
 key=k;try{localStorage.setItem('ghh.adminKey',k)}catch{}alert('motionPause unlocked on this phone')}
addEventListener('hashchange',unlock);unlock();
setInterval(()=>{const menu=game.mode=='menu';bar.style.display=menu||!key?'none':'';if(menu){window.mpSlow=1;if(draft)close()}hook(me.character);hook(rival.character)},300);
})();

// ---------- editor camera: drag to turn, pinch to zoom. The page itself never zooms.
(()=>{
const stop=e=>e.preventDefault();for(const n of['gesturestart','gesturechange','dblclick'])document.addEventListener(n,stop,{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
document.documentElement.style.touchAction='manipulation';
const view=document.createElement('div'),panel=$('mpp'),fingers=new Map();view.hidden=true;
view.style.cssText='position:fixed;inset:0;z-index:2147483500;touch-action:none';document.body.append(view);
let az=0,el=.15,dist=4.2;
const spread=()=>{const[a,b]=[...fingers.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
view.onpointerdown=e=>{view.setPointerCapture(e.pointerId);fingers.set(e.pointerId,[e.clientX,e.clientY])};
view.onpointermove=e=>{const p=fingers.get(e.pointerId);if(!p)return;
 if(fingers.size>1){const was=spread();fingers.set(e.pointerId,[e.clientX,e.clientY]);dist=clamp(dist*was/Math.max(1,spread()),1.4,9)}
 else{az-=(e.clientX-p[0])*.012;el=clamp(el+(e.clientY-p[1])*.008,-.15,1.3);fingers.set(e.pointerId,[e.clientX,e.clientY])}};
view.onpointerup=view.onpointercancel=e=>fingers.delete(e.pointerId);
new MutationObserver(()=>{if(panel.hidden){fingers.clear();view.hidden=true}else if(view.hidden){view.hidden=false;az=me.yaw;el=.15;dist=4.2}}).observe(panel,{attributes:true,attributeFilter:['hidden']});
const make=makeCamera;makeCamera=(eye,look,tn,as,shift)=>{if(view.hidden||!me.J)return make(eye,look,tn,as,shift);
 const c=window.mpAim||me.J.pelvis,aim=[c[0],c[1]-dist*.16,c[2]]; // aim low so the player sits above the panel
 return make([c[0]+Math.sin(az)*Math.cos(el)*dist,c[1]+Math.sin(el)*dist,c[2]+Math.cos(az)*Math.cos(el)*dist],aim,tn,as,[0,0])};
})();

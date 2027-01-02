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
const span=m=>m.startsWith('celebration')?.25:m.startsWith('dribble')?.22:.1; // running with ball uses .1 // how much of the move around the paused frame changes
const near=(m,at)=>k=>Math.abs(k.at-at)<span(m);
function editsFor(m,u){const mine=draft&&draft.move==m;
 if(!timed(m))return(mine?draft.parts:poses[m])||{};
 let keys=poses[m]?.k||[];if(mine)keys=[...keys.filter(k=>!near(m,draft.at)(k)),{at:draft.at,parts:draft.parts}];
 const hit=keys.filter(near(m,u)).map(k=>{const t=1-Math.abs(k.at-u)/span(m);return[k.parts,t*t*(3-2*t)]}),total=Math.max(1,hit.reduce((s,h)=>s+h[1],0)),out={};
 for(const[parts,w]of hit)for(const p in parts){out[p]??={};for(const k in parts[p])out[p][k]=(out[p][k]||0)+parts[p][k]*w/total}
 return out}
function apply(q,E){
 const o={...q,arms:q.arms.map(a=>({...a})),feet:q.feet.map(f=>({...f}))},R=actorRight(q.yaw),F=actorFwd(q.yaw);
 const shift=(p,s,e)=>add(add(add(p,R,s*(e.x||0)),[0,e.y||0,0]),F,e.z||0);
 ['rArm','lArm'].forEach((n,i)=>{const e=E[n];if(!e)return;const a=o.arms[i],s=i?-1:1;a.wrist=shift(a.wrist,s,e);
  if(e.bend){const p=a.pole||[i?1:-1,-.45,-.6];a.pole=[p[0],p[1]+e.bend,p[2]]}
  if(e.turn){const M=axisAngle(norm(a.finger),e.turn*s);a.palm=rot(M,a.palm)}});
 ['rLeg','lLeg'].forEach((n,i)=>{const e=E[n];if(!e)return;const f=o.feet[i];f.p=shift(f.p,i?-1:1,e);f.pitch=(f.pitch||0)+(e.bend||0)});
 const h=E.head,t=E.body;
 if(h){o.headYaw+=h.x||0;o.headPitch+=h.y||0}
 if(t){o.roll+=t.x||0;o.hip-=t.y||0;o.lean+=t.z||0;o.twist+=t.turn||0}
 return o}
const rig=toRigPose;toRigPose=(A,...r)=>{const q=rig(A,...r);actors.set(q,A);return q};
const solve=solveSkeleton;solveSkeleton=(D,q)=>{const A=actors.get(q);if(!A)return solve(D,q);
 const move=moveOf(A),u=timeOf(A,move),J=solve(D,apply(q,editsFor(move,u)));meta.set(J.bones,{D,q,move,u});return J};
// while paused, redraw from the untouched pose so slider changes show instantly
const hook=c=>{if(c.mp)return;c.mp=1;const draw=c.draw;c.draw=function(cam,bones,tint){const m=window.GP&&meta.get(bones);
 if(m){m.out??={};const E=editsFor(m.move,m.u),s=JSON.stringify(E);if(m.out.s!==s)m.out={s,b:solve(m.D,apply(m.q,E)).bones};return draw.call(this,cam,m.out.b,tint)}
 return draw.call(this,cam,bones,tint)}};
document.head.insertAdjacentHTML('beforeend','<style>#mpb{position:fixed;top:calc(env(safe-area-inset-top) + 64px);right:8px;z-index:2147483600;touch-action:none}#mpp{position:fixed;left:0;right:0;bottom:0;z-index:2147483600;background:#111e;color:#fff;padding:10px 12px calc(env(safe-area-inset-bottom) + 10px);max-height:48%;overflow:auto;font:14px sans-serif;touch-action:pan-y}#mpb button,#mpp button{padding:10px 12px;margin:2px;border:0;border-radius:8px;background:#333;color:#fff;font-weight:700}#mpb button,#mpp button.on{background:#e8760c}#mpp input{width:100%}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="mpb"><button>⏸ motionPause</button></div><div id="mpp" hidden></div>');
const bar=$('mpb'),panel=$('mpp');
const parts={rArm:'Right arm',lArm:'Left arm',rLeg:'Right leg',lLeg:'Left leg',head:'Head',body:'Body'};
const labels=p=>p=='head'?{x:'Turn',y:'Nod'}:p=='body'?{x:'Side tilt',y:'Crouch',z:'Lean',turn:'Twist'}:{x:'In / out',y:'Down / up',z:'Back / front',bend:p.endsWith('Arm')?'Elbow':'Toe',...(p.endsWith('Arm')&&{turn:'Wrist'})};
function open(){const m=moveOf(me),at=timeOf(me,m),old=timed(m)?poses[m]?.k?.find(near(m,at))?.parts:poses[m];draft={move:m,at,parts:structuredClone(old||{})};dirty=false;show()}
// keep the sliders' result on this move
function commit(){if(!draft||!dirty)return;const m=draft.move,has=Object.keys(draft.parts).length;
 const entry=timed(m)?{k:[...(poses[m]?.k||[]).filter(k=>!near(m,draft.at)(k)),...(has?[{at:draft.at,parts:draft.parts}]:[])]}:draft.parts;
 poses[m]=mine[m]=entry;keep();dirty=false}
async function publish(){if(!Object.keys(mine).length)return;key||=prompt('Admin key (needed to show everyone)')||'';
 if(!key)return flash('Saved on this phone only','#ffd23f');
 for(const[m,entry]of Object.entries(mine)){const r=await fetch('/api/poses',{method:'POST',headers:{'x-admin-key':encodeURIComponent(key)},body:JSON.stringify({move:m,parts:entry})}).catch(()=>null);
  if(!r?.ok){if(r?.status==403){key='';try{localStorage.removeItem('ghh.adminKey')}catch{}}return flash(r?.status==403?'Wrong admin key':'Saved here, but the server did not take it','#ff5555')}
  delete mine[m];keep()}
 flash('Live for everyone','#7CFC00')}
// play forward a few ticks, then freeze again
function step(){commit();draft=null;for(let i=0;i<4;i++){Object.assign(input,held);update(1/120)}open()}
function close(){commit();window.GP=false;draft=null;panel.hidden=true;input.x=input.y=0;input.shoot=false}
function show(){panel.hidden=false;const e=draft.parts[part]||{};
 panel.innerHTML=`<b>Editing: ${draft.move}${timed(draft.move)?' (this frame)':''}</b><div><button data-a="step">Next frame ▶</button><button data-a="close">Resume</button><button data-a="live">✅ Go live</button></div><div>${Object.entries(parts).map(([k,n])=>`<button data-p="${k}" class="${k==part?'on':''}">${n}</button>`).join('')}</div>`+
 Object.entries(labels(part)).map(([k,n])=>`<label>${n}<input type="range" data-k="${k}" min="-.6" max=".6" step=".02" value="${e[k]||0}"></label>`).join('')+'<button data-a="reset">Reset this part</button>'}
// pointerdown, so it works while another finger is still on the stick
bar.firstChild.onpointerdown=e=>{e.preventDefault();e.stopPropagation();if(draft)return close();held={x:input.x,y:input.y};window.GP=true;open()};
panel.oninput=e=>{const k=e.target.dataset.k;if(k){(draft.parts[part]??={})[k]=+e.target.value;dirty=true}};
panel.onclick=e=>{const{p,a}=e.target.dataset;
 if(p){part=p;show()}
 if(a=='reset'){delete draft.parts[part];dirty=true;show()}
 if(a=='step')step();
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
setInterval(()=>{const menu=game.mode=='menu';bar.style.display=menu||!key?'none':'';if(menu&&draft)close();hook(me.character);hook(rival.character)},300);
})();

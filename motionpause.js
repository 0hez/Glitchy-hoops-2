'use strict';
// Motion Pause: freeze the game, pose a body part, publish it for everyone. Edits are saved per move.
(()=>{
let poses={},draft=null,key='',part='rArm',mode='';
const meta=new WeakMap(),actors=new WeakMap();
const load=()=>fetch('/api/poses',{cache:'no-store'}).then(r=>r.ok?r.json():null).then(d=>{if(d)poses=d}).catch(()=>{});
load();setInterval(load,15000);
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
document.head.insertAdjacentHTML('beforeend','<style>#mpb{position:fixed;top:calc(env(safe-area-inset-top) + 64px);right:8px;z-index:60;display:flex;gap:6px}#mpp{position:fixed;left:0;right:0;bottom:0;z-index:61;background:#111d;color:#fff;padding:10px 12px calc(env(safe-area-inset-bottom) + 10px);max-height:46%;overflow:auto;font:14px sans-serif}#mpb button,#mpp button{padding:9px 12px;border:0;border-radius:8px;background:#333;color:#fff}#mpp button.on{background:#e8760c}#mpp input{width:100%}</style>');
document.body.insertAdjacentHTML('beforeend','<div id="mpb"><button>⏸ Pause</button><button>🦾 Motion</button></div><div id="mpp" hidden></div>');
const bar=$('mpb'),panel=$('mpp');
const parts={rArm:'Right arm',lArm:'Left arm',rLeg:'Right leg',lLeg:'Left leg',head:'Head',body:'Body'};
const labels=p=>p=='head'?{x:'Turn',y:'Nod'}:p=='body'?{x:'Side tilt',y:'Crouch',z:'Lean',turn:'Twist'}:{x:'In / out',y:'Down / up',z:'Back / front',bend:p.endsWith('Arm')?'Elbow':'Toe',...(p.endsWith('Arm')&&{turn:'Wrist'})};
function close(){window.GP=false;draft=null;mode='';panel.hidden=true}
function show(){panel.hidden=false;
 if(mode=='pause'){panel.innerHTML='<b>Paused</b><br><br><button data-a="close">▶ Resume</button>';return}
 const e=draft.parts[part]||{};
 panel.innerHTML=`<b>Editing: ${draft.move}${timed(draft.move)?' (this frame only)':''}</b><div>${Object.entries(parts).map(([k,n])=>`<button data-p="${k}" class="${k==part?'on':''}">${n}</button>`).join(' ')}</div>`+
 Object.entries(labels(part)).map(([k,n])=>`<label>${n}<input type="range" data-k="${k}" min="-.6" max=".6" step=".02" value="${e[k]||0}"></label>`).join('')+
 '<button data-a="save">✅ Go live</button> <button data-a="reset">Reset part</button> <button data-a="close">Cancel</button>'}
const [pb,mb]=bar.children;
pb.onclick=()=>{close();window.GP=true;mode='pause';show()};
mb.onclick=()=>{close();window.GP=true;mode='edit';const m=moveOf(me),at=timeOf(me,m),old=timed(m)?poses[m]?.k?.find(near(m,at))?.parts:poses[m];draft={move:m,at,parts:structuredClone(old||{})};show()};
panel.oninput=e=>{const k=e.target.dataset.k;if(k)(draft.parts[part]??={})[k]=+e.target.value};
panel.onclick=async e=>{const{p,a}=e.target.dataset;
 if(p){part=p;show()}
 if(a=='reset'){delete draft.parts[part];show()}
 if(a=='close')close();
 if(a=='save'){key||=prompt('Admin key')||'';if(!key)return;
  await load();const m=draft.move,entry=timed(m)?{k:[...(poses[m]?.k||[]).filter(k=>!near(m,draft.at)(k)),...(Object.keys(draft.parts).length?[{at:draft.at,parts:draft.parts}]:[])]}:draft.parts;
  const r=await fetch('/api/poses',{method:'POST',headers:{'x-admin-key':encodeURIComponent(key)},body:JSON.stringify({move:m,parts:entry})}).catch(()=>null);
  if(r?.ok){poses[m]=entry;flash('Live for everyone','#7CFC00');close()}else{if(r?.status==403)key='';flash(r?.status==403?'Wrong admin key':'Could not save','#ff5555')}}};
setInterval(()=>{bar.hidden=game.mode=='menu';if(bar.hidden&&mode)close();hook(me.character);hook(rival.character)},300);
})();

'use strict';
// Mod Studio: admins move, rename and hide labels and edit any player's body. The server sends it to every player.
(()=>{
let ui={pos:{},text:{}},mode='',sel=null,drag=null,cam=null,seen='';
const sheet=document.head.appendChild(el('style'));
const path=e=>{const p=[];while(e&&e!=document.body){if(e.id){p.unshift('#'+CSS.escape(e.id));return p.join('>')}
 const t=e.tagName;p.unshift(t.toLowerCase()+':nth-of-type('+([...e.parentNode.children].filter(c=>c.tagName==t).indexOf(e)+1)+')');e=e.parentNode}return'body>'+p.join('>')};
const find=q=>{try{return document.querySelector(q)}catch{return null}};
function paint(){sheet.textContent=Object.entries(ui.pos).map(([q,p])=>/[{}<]/.test(q)?'':`${q}{${p.hide?(mode?'opacity:.3':'display:none'):`translate:${+p.x||0}vw ${+p.y||0}vh`}!important}`).join('\n');
 for(const[q,t]of Object.entries(ui.text)){const e=find(q);if(e&&!e.children.length&&e.textContent!=t){e.dataset.was??=e.textContent;e.textContent=t}}}
setInterval(paint,600);
const KEYS={heightCm:'Height',weightKg:'Weight',wingspanCm:'Wingspan',shoulder:'Shoulders'};
let target='',wait=0;
function applyBody(uid,body){const n=window.netInfo(),hit=u=>uid=='*'||u==uid;
 if(hit(n.uid)&&Object.keys(body).some(k=>me.profile.body[k]!=body[k])){Object.assign(me.profile.body,body);me.character.build(me.profile);saveProfile()}
 for(const[id,o]of n.others)if(hit(o.uid)){o.p.body={...o.p.body,...body};o.character.build(o.p);if(id==n.match)versusBody(o)}}
const versusBody=o=>{rival.profile={...rival.profile,body:{...o.p.body}};rival.character.build(o.p)};
window.onBody=d=>applyBody(d.uid,d.body);
// body edits saved on the server: 'EVERY player' first, then per-player ones
const bodies=all=>{for(const[u,b]of Object.entries(all||{}))if(b)applyBody(u,b)};
const start=window.start1v1;window.start1v1=(host,o)=>{start(host,o);if(o?.p)versusBody(o)};
const send=(uid,body)=>{let key='';try{key=localStorage.getItem('ghh-admin')||''}catch{}
 if(!key||!window.net.ready())return flash('Not connected as admin');window.net.send({t:'admin',key,cmd:'body',uid,body})};
const old=window.onServer;window.onServer=d=>{old?.(d);if(d.t!='state'||!d.ui)return;const s=JSON.stringify(d.ui);if(s==seen)return;seen=s;
 for(const q in ui.text){const e=find(q);if(e?.dataset.was!=null&&!d.ui.text?.[q])e.textContent=e.dataset.was}
 ui={pos:{},text:{},body:{},...JSON.parse(s)};paint();bodies(d.bodies)};
const publish=()=>{let key='';try{key=localStorage.getItem('ghh-admin')||''}catch{}
 if(!key||!window.net.ready())return flash('Not connected as admin');
 if(JSON.stringify(ui).length>=12000)return flash('Too many edits: reset some');
 window.net.send({t:'admin',key,cmd:'ui',ui});flash('Sent to everyone','#3ddc6e')};
const B=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
document.head.appendChild(el('style')).textContent=`#studio{position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:2147483001;display:none;flex-wrap:wrap;gap:6px;align-items:center;max-height:42vh;overflow:auto;padding:10px;border:2px solid #c084fc;border-radius:16px;background:#130b24f2;color:#fff;font:700 13px system-ui}
#studio button,#stgo{min-height:36px;padding:0 12px;border:0;border-radius:10px;color:#fff;font-weight:800;background:linear-gradient(135deg,#7c3aed,#db2777)}#studio label{width:100%;display:flex;gap:8px}#studio input{flex:1}#studio select{min-height:36px;border-radius:10px}.stsel{outline:3px dashed #f0abfc!important}\n/* labels that ignore touches can still be grabbed while moving */body.stmove *{pointer-events:auto!important}body.stmove canvas{pointer-events:none!important}`;
const bar=document.body.appendChild(el('div',{id:'studio'}));
const pickEl=e=>{sel?.classList.remove('stsel');sel=e;e?.classList.add('stsel')};
function begin(m){mode=m;document.body.classList.toggle('stmove',m=='labels');pickEl(null);draw();paint()}
function draw(){bar.style.display=mode?'flex':'none';if(!mode)return;
 const top=[B('Move labels',()=>begin('labels')),B('Edit body',()=>begin('body')),B('Done',()=>begin(''))];
 if(mode=='labels')bar.replaceChildren(...top,el('span',{textContent:'Drag to move. Tap to select.'}),
  B('Rename',()=>{if(!sel)return;const leaf=sel.children.length?[...sel.querySelectorAll('*')].find(c=>!c.children.length&&c.textContent.trim()):sel;if(!leaf)return;
   const t=prompt('New text',leaf.textContent);if(t){ui.text[path(leaf)]=t.slice(0,60);paint();publish()}}),
  B('Hide / show',()=>{if(!sel)return;const q=path(sel);ui.pos[q]={...ui.pos[q],hide:!ui.pos[q]?.hide};paint();publish()}),
  B('Reset this',()=>{if(!sel)return;for(const e of[sel,...sel.querySelectorAll('*')]){const q=path(e);delete ui.pos[q];delete ui.text[q];if(e.dataset.was!=null)e.textContent=e.dataset.was}paint();publish()}));
 else{const n=window.netInfo(),list=[[n.uid,'Me'],...[...n.others.values()].filter(o=>o.uid).map(o=>[o.uid,o.name]),['*','EVERY player']];
  if(!list.some(x=>x[0]==target))target=n.uid;
  const o=[...n.others.values()].find(o=>o.uid==target),body={...(o?o.p.body:me.profile.body)},all=target=='*';
  const pick=el('select',{onchange:()=>{target=pick.value;draw()}},...list.map(([v,t])=>el('option',{value:v,textContent:t})));pick.value=target;
  const live=()=>{if(!wait)wait=setTimeout(()=>{wait=0;send(target,body)},150)};
  bar.replaceChildren(...top,pick,el('span',{textContent:all?'Moving a slider changes everyone.':'Changes show live.'}),
   ...Object.entries(KEYS).map(([k,t])=>{const[lo,hi]=DATA.body[k];return el('label',{},t,el('input',{type:'range',min:lo,max:hi,step:k=='shoulder'?.01:1,value:body[k],oninput:e=>{body[k]=+e.target.value;if(!all)applyBody(target,body);live()}}))}),
   B(all?'Unlock everyone':'Let them edit again',()=>{send(target,null);flash('Unlocked')}))}}
const world=drawWorld;drawWorld=(c,s)=>{cam=c;world(c,s)};
const mine=e=>bar.contains(e.target)||e.target.closest?.('#stdock')&&!(mode=='labels'&&e.target==mod);
addEventListener('pointerdown',e=>{if(!mode||mine(e))return;
 if(mode=='body'){const n=window.netInfo(),near=(x,z)=>{const f=cam?.project([x,0,z]),h=cam?.project([x,2,z]);return f&&h&&Math.abs(e.clientX-f[0])<60&&e.clientY>h[1]-30&&e.clientY<f[1]+30};
  let hit=near(me.x,me.z)?n.uid:'';for(const[id,o]of n.others)if(id==n.match?near(rival.x,rival.z):!o.tag.hidden&&near(o.x,o.z))hit=o.uid;
  if(hit){target=hit;draw()}return}
 e.preventDefault();e.stopImmediatePropagation();// the first visible thing with words under the finger, looking through see-through layers
 const words=document.elementsFromPoint(e.clientX,e.clientY).find(n=>[...n.childNodes].some(c=>c.nodeType==3&&c.textContent.trim())&&(n.checkVisibility?.({opacityProperty:true,visibilityProperty:true})??true));
 if(!words||words==document.body)return;const t=words.closest('button,h1,h2,h3,label,a,summary')||words;pickEl(t);const q=path(t),p=ui.pos[q]||{x:0,y:0};drag={q,x:e.clientX,y:e.clientY,ox:p.x||0,oy:p.y||0,moved:false}},true);
addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.moved&&Math.hypot(dx,dy)<8)return;drag.moved=true;
 ui.pos[drag.q]={x:+(drag.ox+dx/innerWidth*100).toFixed(1),y:+(drag.oy+dy/innerHeight*100).toFixed(1)};paint()},true);
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>{if(drag?.moved)publish();drag=null},true);
for(const n of['click','touchstart','touchmove'])addEventListener(n,e=>{if(mode=='labels'&&!mine(e)){e.preventDefault();e.stopImmediatePropagation()}},{capture:true,passive:false});
// add the Studio button inside the MOD menu
const mod=[...document.querySelectorAll('button')].find(b=>b.textContent=='MOD');
if(mod){mod.parentNode.id='stdock';const b=B('✨ Mod Studio',()=>{mod.click();begin('labels')});b.id='stgo';b.style.background='linear-gradient(135deg,#7c3aed,#db2777)';b.style.color='#fff';mod.nextSibling.prepend(b)}
})();

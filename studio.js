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
document.head.appendChild(el('style')).textContent=`#studio{max-height:45vh;overflow-y:auto;position:fixed;left:8px;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);z-index:2147483001;display:none;flex-wrap:wrap;gap:6px;align-items:center;max-height:42vh;overflow:auto;padding:10px;border:2px solid #c084fc;border-radius:16px;background:#130b24f2;color:#fff;font:700 13px system-ui}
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
   B(all?'Unlock everyone':'Let them edit again',()=>{send(target,null);flash('Unlocked')}),...rigUI())}}
// Body shaper: make any part fatter, skinnier, longer or move it. [id, label, bone, keep this side still (-1 back, 1 front)]
const SHAPES=[['head','Head',2],['back','Upper back',1,1],['chest','Chest',1,-1],['torso','Whole upper body',1],['low','Lower back',0,1],['belly','Belly',0,-1],['hips','Hips',0],
 ['lua','Left upper arm',6],['lfa','Left forearm',7],['lhd','Left hand',8],['rua','Right upper arm',3],['rfa','Right forearm',4],['rhd','Right hand',5],
 ['lth','Left thigh',12],['lsh','Left shin',13],['lft','Left foot',14],['rth','Right thigh',9],['rsh','Right shin',10],['rft','Right foot',11]];
let shape='back';
function reshape(D,B,F,bind,kids){for(const[id,,b,keep]of SHAPES){const v=F['s'+id];if(!v)continue;const[size=100,length=100,mx=0,my=0,mz=0]=v,k=size/100,kl=length/100,o=bind[b],m=b*16;
  const end={3:4,4:5,6:7,7:8,9:10,10:11,12:13,13:14}[b],raw=end!=null?bind[end].map((x,i)=>x-o[i]):b==5||b==8?[0,-1,0]:b>10&&b%3==2?[0,0,1]:[0,1,0],l=Math.hypot(...raw)||1,u=raw.map(x=>x/l);
  // scale in the part's own space: thickness across it, length along it. "keep" holds one surface still so only the other grows.
  const pivot=[o[0],o[1],o[2]+(keep||0)*.09];
  const linear=c=>keep?c.map((x,i)=>x*(i==2?k:i==1?kl:1)):c.map((x,i)=>k*x+(kl-k)*u[i]*(u[0]*c[0]+u[1]*c[1]+u[2]*c[2]));
  const R=[0,1,2].map(c=>[B[m+c*4],B[m+c*4+1],B[m+c*4+2]]),rot=p=>[0,1,2].map(r=>R[0][r]*p[0]+R[1][r]*p[1]+R[2][r]*p[2]);
  const moved=linear(pivot),t=rot([pivot[0]-moved[0]+mx/100,pivot[1]-moved[1]+my/100,pivot[2]-moved[2]+mz/100]);
  const cols=[[1,0,0],[0,1,0],[0,0,1]].map(e=>rot(linear(e)));
  // parts further down the limb slide along so a longer arm or leg stays joined up
  if(end!=null&&kl!=1){const d=rot(raw.map(x=>x*(kl-1)));for(const c of kids(b).slice(1))for(let r=0;r<3;r++)B[c*16+12+r]+=d[r]}
  for(let c=0;c<3;c++)for(let r=0;r<3;r++)B[m+c*4+r]=cols[c][r];for(let r=0;r<3;r++)B[m+12+r]+=t[r]}}
// Body ligament editor: bend any joint of your player or a coded player, live
const PARTS=[[1,'Back'],[2,'Head / neck'],[6,'Left shoulder'],[7,'Left elbow'],[8,'Left wrist'],[3,'Right shoulder'],[4,'Right elbow'],[5,'Right wrist'],[12,'Left hip'],[13,'Left knee'],[14,'Left ankle'],[9,'Right hip'],[10,'Right knee'],[11,'Right ankle']];
let rigs={},who='me',part=10;try{rigs=JSON.parse(localStorage.getItem('ghh-rig'))||{}}catch{}
const rigKey=w=>w=='me'?'u:'+(window.netInfo().uid||'me'):'m:'+w;
const rigOf=k=>ui.rig?.[k]||rigs[k];
const assign=()=>{const n=window.netInfo(),set=(a,uid)=>{const c=a?.character;if(c?.dims)c.dims.fix=(uid&&rigOf('u:'+uid))||rigOf('m:'+c.model)};
 set(me,n.uid||'me');set(rival);for(const o of n.others.values())set(o,o.uid)};
setInterval(assign,300);
const kids=b=>b==1?[1,2,3,4,5,6,7,8]:b>2&&(b%3)<2?[b,b+1,...(b%3==0?[b+2]:[])]:[b];
const solve=solveSkeleton;solveSkeleton=(D,q)=>{const J=solve(D,q),F=D.fix;if(!F||!J?.bones)return J;
 const B=J.bones,L=(D.parts||(D.parts=bodyParts(D))).limbs,A=L[1],C=L[-1];
 const bind=[[0,D.pelvis,0],[0,D.pelvis+D.waist,0],[0,D.top+.06,0],A.sh,A.el,A.wr,C.sh,C.el,C.wr,A.hip,A.kn,A.an,C.hip,C.kn,C.an];
 const pt=b=>[0,1,2].map(r=>B[b*16+r]*bind[b][0]+B[b*16+4+r]*bind[b][1]+B[b*16+8+r]*bind[b][2]+B[b*16+12+r]);
 const turn=(b,axis,ang)=>{const l=Math.hypot(...axis);if(!ang||l<1e-6)return;const[x,y,z]=axis.map(v=>v/l),c=Math.cos(ang),s=Math.sin(ang),o=pt(b);
  const rot=v=>{const d=(x*v[0]+y*v[1]+z*v[2])*(1-c);return[v[0]*c+(y*v[2]-z*v[1])*s+x*d,v[1]*c+(z*v[0]-x*v[2])*s+y*d,v[2]*c+(x*v[1]-y*v[0])*s+z*d]};
  for(const k of kids(b)){for(const col of[0,4,8]){const i=k*16+col;B.set(rot([B[i],B[i+1],B[i+2]]),i)}const i=k*16+12;B.set(rot([B[i]-o[0],B[i+1]-o[1],B[i+2]-o[2]]).map((v,r)=>v+o[r]),i)}};
 for(const[id,[bend=0,side=0,twist=0,str=0]]of Object.entries(F)){if(id[0]=='s')continue;const b=+id,col=i=>[B[b*16+i],B[b*16+i+1],B[b*16+i+2]];
  if(str&&[4,7,10,13].includes(b)){const p=pt(b-1),m=pt(b),e=pt(b+1),u=m.map((v,i)=>v-p[i]),d=e.map((v,i)=>v-m[i]),x=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
   turn(b,x,Math.atan2(Math.hypot(...x),d[0]*u[0]+d[1]*u[1]+d[2]*u[2])*str/100)}
  turn(b,col(0),bend*Math.PI/180);turn(b,col(8),side*Math.PI/180);turn(b,col(4),twist*Math.PI/180)}
 reshape(D,B,F,bind,kids);
 return J};
function shapeUI(cur,save,sel){const vals=cur()['s'+shape]||[100,100,0,0,0];
 const slider=(t,i,lo,hi)=>el('label',{},t,el('input',{type:'range',min:lo,max:hi,step:1,value:vals[i],oninput:e=>{vals[i]=+e.target.value;save({...cur(),['s'+shape]:vals})}}));
 return[el('span',{textContent:'Shape: pick any part, then change its size or place.'}),sel(SHAPES.map(([id,t])=>[id,t]),shape,v=>shape=v),
  slider('Skinny ↔ Fat',0,40,220),slider('Shorter ↔ Longer',1,50,160),slider('Move left ↔ right',2,-40,40),slider('Move down ↔ up',3,-40,40),slider('Move back ↔ front',4,-40,40),
  B('Reset this shape',()=>{const r=cur();delete r['s'+shape];save(r);draw()})]}
let rigWait=0;
function rigUI(){const k=rigKey(who),sel=(list,v,f)=>{const s=el('select',{onchange:()=>{f(s.value);draw()}},...list.map(([a,t])=>el('option',{value:a,textContent:t})));s.value=v;return s};
 const save=v=>{rigs[k]=v;(ui.rig||={})[k]=v;try{localStorage.setItem('ghh-rig',JSON.stringify(rigs))}catch{}assign();clearTimeout(rigWait);rigWait=setTimeout(publish,500)};
 const cur=()=>({...rigOf(k)}),vals=cur()[part]||[0,0,0,0];
 const slider=(t,i,lo,hi)=>el('label',{},t,el('input',{type:'range',min:lo,max:hi,step:1,value:vals[i]||0,oninput:e=>{vals[i]=+e.target.value;save({...cur(),[part]:vals})}}));
 return[el('span',{textContent:'Ligaments: pick who, then the body part.'}),sel([['me','My player'],...Object.keys(DATA.models).filter(m=>m!='custom').map(m=>[m,(typeof CHARS!='undefined'&&CHARS[m])||m])],who,v=>who=v),
  sel(PARTS,part,v=>part=+v),slider('Bend',0,-120,120),slider('Side',1,-90,90),slider('Twist',2,-90,90),...([4,7,10,13].includes(part)?[slider('Straighten',3,0,100)]:[]),
  B('Reset part',()=>{const r=cur();delete r[part];save(r);draw()}),...shapeUI(cur,save,sel),B('Reset whole body',()=>{save({});draw()})]}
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
const mod=$('modbtn');
if(mod){mod.parentNode.id='stdock';const b=B('✨ Mod Studio',()=>{mod.click();begin('labels')});b.id='stgo';b.style.cssText='width:100%;margin-top:10px;background:linear-gradient(135deg,#7c3aed,#db2777);color:#fff';$('modsheet').firstChild.after(b)}
})();

// ---------- Mod Studio and MOD tools: small boxes that can be dragged around and folded away
(()=>{
const css=document.head.appendChild(document.createElement('style'));
css.textContent=`html body #studio,html body #modsheet{left:8px;top:calc(env(safe-area-inset-top,0px) + 110px);right:auto;bottom:auto;width:min(270px,72vw);max-width:none;max-height:34vh;margin:0;box-sizing:border-box;overflow-y:auto}
.fhandle{display:flex;flex:0 0 100%;justify-content:space-between;align-items:center;gap:8px;cursor:move;touch-action:none;user-select:none;-webkit-user-select:none;font:900 13px system-ui}
#studio .fhandle button,#modsheet .fhandle button{min-height:32px;min-width:38px}
#studio.folded,#modsheet.folded{max-height:none;overflow:hidden}#studio.folded>:not(.fhandle),#modsheet.folded>:not(.mhead){display:none!important}`;
function float(box,key,title){
 let at=null,grab=null;try{at=JSON.parse(localStorage.getItem(key))}catch{}
 const put=()=>{if(!at||!box.offsetWidth)return;at.x=Math.max(0,Math.min(innerWidth-box.offsetWidth,at.x));at.y=Math.max(0,Math.min(innerHeight-48,at.y));
  box.style.setProperty('left',at.x+'px','important');box.style.setProperty('top',at.y+'px','important')};
 const fold=document.createElement('button');fold.type='button';fold.textContent='–';
 fold.onclick=()=>{fold.textContent=box.classList.toggle('folded')?'+':'–';put()};
 let head=box.querySelector('.mhead');
 if(head){head.classList.add('fhandle');head.insertBefore(fold,head.lastChild)}
 else{head=document.createElement('div');head.className='fhandle';const name=document.createElement('span');name.textContent='✥ '+title;head.append(name,fold)}
 // the studio redraws its contents, so put the drag bar back on top each time
 const keep=()=>{if(!box.contains(head))box.prepend(head)};keep();
 new MutationObserver(()=>{keep();put()}).observe(box,{childList:true,attributes:true,attributeFilter:['hidden']});
 head.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();const r=box.getBoundingClientRect();grab=[e.clientX-r.left,e.clientY-r.top];head.setPointerCapture(e.pointerId)});
 head.addEventListener('pointermove',e=>{if(!grab)return;at={x:e.clientX-grab[0],y:e.clientY-grab[1]};put()});
 head.onpointerup=head.onpointercancel=()=>{grab=null;try{localStorage.setItem(key,JSON.stringify(at))}catch{}};
 addEventListener('resize',put);put()}
float(document.getElementById('studio'),'ghh-studio-at','Mod Studio');
const sheet=document.getElementById('modsheet');if(sheet)float(sheet,'ghh-mod-at','MOD TOOLS');
})();

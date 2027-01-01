'use strict';
// Park Builder: the admin adds and edits items per map; the server shows them to every player live.
(()=>{
const BRICK=0,PANEL=1,GLASS=2;
// parts: B box, S ball, C post, K cone, W wheel. [shape,x,y,z,w,h,d,color (0 = your color),material,facade style]
const B=(x,y,z,w,h,d,c,id,s)=>['B',x,y,z,w,h,d,c,id,s],S=(x,y,z,w,h,d,c,id)=>['S',x,y,z,w,h,d,c,id],C=(x,y,z,w,h,d,c,id)=>['C',x,y,z,w,h,d,c,id],K=(x,y,z,w,h,d,c,id)=>['K',x,y,z,w,h,d,c,id],W=(x,y,z,r)=>[['W',x,y,z,r,.25,r,[.02,.02,.025]],['W',x,y,z,r*.55,.27,r*.55,[.6,.62,.66]]];
const roof=(y,w,d,c)=>[0,1,2,3,4].map(i=>B(0,y+i*.22,0,w,.23,d*(1-i*.21),c,9)),legs=(x,z,h,t,c)=>[-x,x].flatMap(a=>[-z,z].map(b=>C(a,h/2,b,t,h,t,c,9)));
const DARK=[.03,.03,.04],WHITE=[.75,.75,.72],GLOW=[1,.85,.5],LEAF=[.07,.25,.05],WOOD=[.25,.12,.04],STONE=[.4,.39,.36],GLAZE=[.1,.2,.3];
const ITEMS={
House:['#c4623f',[B(0,1.5,0,5,3,4,0,4,BRICK),roof(3.1,5.5,4.5,[.18,.05,.04]),B(1.4,4,-.8,.5,1.4,.5,[.2,.08,.05],9),B(0,.9,2.03,.9,1.8,.08,WOOD,9),S(.28,.9,2.1,.09,.09,.09,GLOW,7),B(0,.08,2.4,1.6,.16,.8,STONE,9)]],
Tower:['#7d93b0',[B(0,6,0,5,12,5,0,4,GLASS),B(0,12.2,0,5.3,.4,5.3,DARK),C(0,13.5,0,.12,2.4,.12,STONE),S(0,14.8,0,.25,.25,.25,[1,.1,.05],7)]],
Shop:['#e3b45c',[B(0,1.5,0,5,3,3.5,0,4,PANEL),B(0,3.1,0,5.3,.25,3.8,DARK),B(0,1.1,1.78,3.4,1.7,.06,GLAZE),[-2,-1,0,1,2].map(i=>B(i*.9,2.35,2.15,.9,.1,.9,i%2?WHITE:[.55,.03,.03])),B(0,2.85,1.82,2.8,.45,.08,GLOW,7)]],
Car:['#d62828',[B(0,.62,0,3.6,.55,1.6,0),B(-.2,1.12,0,1.9,.55,1.5,0),B(-.2,1.14,0,1.7,.38,1.54,GLAZE),B(1.81,.7,.5,.05,.18,.35,GLOW,7),B(1.81,.7,-.5,.05,.18,.35,GLOW,7),B(-1.81,.7,0,.05,.14,1.3,[.8,.02,.02],7),[-1.15,1.15].flatMap(x=>[...W(x,.38,.8,.76),...W(x,.38,-.8,.76)])]],
Truck:['#2a6fbb',[B(1.5,1.2,0,1.4,1.5,1.8,0),B(1.7,1.55,0,1.05,.55,1.84,GLAZE),B(-.8,1.55,0,3,2,1.9,WHITE,9),B(-.8,1.4,0,3.02,.25,1.92,0),B(0,.6,0,4.6,.25,1.5,DARK),[-1.6,-.6,1.6].flatMap(x=>[...W(x,.45,.9,.9),...W(x,.45,-.9,.9)])]],
Bus:['#f2b705',[B(0,1.55,0,6,2.1,2,0),B(0,1.9,0,5.6,.7,2.04,GLAZE),[-2,-1,0,1,2].map(i=>B(i,1.9,0,.1,.72,2.06,0)),B(0,1.15,0,6.02,.14,2.02,DARK),B(3.01,.85,0,.05,.2,1.5,GLOW,7),[-2,2].flatMap(x=>[...W(x,.5,1,1),...W(x,.5,-1,1)])]],
Dog:['#a86b32',[S(0,.55,0,1,.5,.45,0,9),S(.58,.88,0,.45,.42,.4,0,9),S(.82,.82,0,.28,.2,.22,0,9),S(.96,.84,0,.09,.09,.09,DARK),S(.55,1.02,.2,.14,.32,.1,WOOD,9),S(.55,1.02,-.2,.14,.32,.1,WOOD,9),S(.78,.98,.13,.07,.07,.07,DARK),S(.78,.98,-.13,.07,.07,.07,DARK),legs(.3,.14,.45,.12,0),C(-.55,.75,0,.09,.45,.09,0,9)]],
Cat:['#777777',[S(0,.35,0,.6,.35,.3,0,9),S(.35,.6,0,.32,.3,.3,0,9),K(.34,.8,.09,.12,.18,.08,0,9),K(.34,.8,-.09,.12,.18,.08,0,9),S(.5,.64,.07,.05,.05,.05,[.3,.8,.1],7),S(.5,.64,-.07,.05,.05,.05,[.3,.8,.1],7),legs(.18,.09,.26,.08,0),C(-.32,.6,0,.07,.5,.07,0,9)]],
Horse:['#5c3317',[S(0,1.35,0,1.9,.85,.7,0,9),C(.85,1.8,0,.35,.95,.3,0,9),S(1.1,2.3,0,.75,.4,.35,0,9),K(.9,2.6,.1,.1,.25,.08,0,9),K(.9,2.6,-.1,.1,.25,.08,0,9),B(.7,2,0,.12,.8,.1,DARK,9),legs(.65,.22,1.15,.17,0),C(-1,1.2,0,.18,.85,.15,DARK,9)]],
Elephant:['#8a8a92',[S(0,1.8,0,2.8,1.9,1.7,0,9),S(1.45,2.35,0,1.2,1.25,1.1,0,9),S(1.25,2.35,.65,.25,1.2,.8,0,9),S(1.25,2.35,-.65,.25,1.2,.8,0,9),C(2.05,1.7,0,.3,1.3,.3,0,9),C(2.05,1.85,.3,.1,.8,.1,WHITE),C(2.05,1.85,-.3,.1,.8,.1,WHITE),S(1.98,2.5,.35,.1,.1,.1,DARK),S(1.98,2.5,-.35,.1,.1,.1,DARK),legs(.85,.5,1.2,.48,0)]],
Oak:['#2f7a24',[C(0,1.2,0,.5,2.4,.5,WOOD,9),[[0,3.3,0,2.6],[1,2.9,.3,1.7],[-1,3,-.3,1.8],[.2,4.1,-.2,1.7],[-.3,3,1,1.5]].map(([x,y,z,r])=>S(x,y,z,r,r*.85,r,0,9))]],
Pine:['#1f5c38',[C(0,.6,0,.35,1.2,.35,WOOD,9),[0,1,2,3].map(i=>K(0,1.7+i*.75,0,2.6-i*.5,1.5,2.6-i*.5,0,9))]],
Flowers:['#e84393',[S(0,.3,0,1.6,.7,1.2,LEAF,9),Array.from({length:14},(_,i)=>S(Math.cos(i*2.4)*.05*i,.67-i*.012,Math.sin(i*2.4)*.04*i,.17,.13,.17,0,9))]],
Bench:['#9c5a24',[[-.22,0,.22].map(z=>B(0,.55,z,2,.08,.18,0,9)),[.82,1.04].map(y=>B(0,y,-.36,2,.16,.07,0,9)),[-.85,.85].flatMap(x=>[B(x,.28,0,.1,.55,.6,DARK),B(x,.8,-.4,.1,.6,.08,DARK)])]],
Lamp:['#26332d',[C(0,.15,0,.45,.3,.45,0),C(0,2,0,.16,4,.16,0),B(0,4.05,0,.6,.1,.6,0),S(0,4.3,0,.42,.45,.42,GLOW,7),K(0,4.65,0,.65,.3,.65,0)]],
Fountain:['#b8b2a4',[C(0,.3,0,3.4,.6,3.4,0,9),C(0,.62,0,3,.05,3,[.08,.4,.7],7),C(0,1.1,0,.4,1.1,.4,0,9),C(0,1.7,0,1.5,.2,1.5,0,9),C(0,1.82,0,1.3,.05,1.3,[.15,.55,.85],7),C(0,2.2,0,.12,.8,.12,[.5,.8,1],7),S(0,2.65,0,.4,.25,.4,[.6,.85,1],7)]],
Pool:['#1aa7d9',[B(0,.1,0,5,.2,3,STONE,9),B(0,.22,0,4.5,.05,2.5,0,7),[-.3,.3].map(z=>C(2.2,.55,z,.07,.9,.07,WHITE))]],
'Food truck':['#19a58c',[B(0,1.5,0,3.8,2,1.9,0),B(-.3,1.7,.97,2,.8,.05,DARK),B(-.3,1.25,1.15,2.2,.1,.45,WHITE),B(-.3,2.3,1.25,2.3,.08,.7,[.8,.2,.05]),B(1.45,1.9,0,.95,.65,1.94,GLAZE),S(-.3,2.85,0,1.1,.6,.8,[.8,.45,.12],9),[-1.3,1.3].flatMap(x=>[...W(x,.45,.95,.85),...W(x,.45,-.95,.85)])]],
Statue:['#c9a13b',[B(0,.5,0,1.4,1,1.4,STONE,9),legs(.18,0,1,.22,0).slice(0,4).map((p,i)=>{p=[...p];p[2]=1.5;return p}),S(0,2.4,0,.7,1,.45,0,9),S(0,3.15,0,.45,.48,.45,0,9),C(.48,2.95,0,.16,1,.16,0),C(-.45,2.4,0,.16,.9,.16,0),S(.48,3.6,0,.55,.55,.55,[.75,.25,.03],9)]],
Rocket:['#e8e8ee',[C(0,3,0,1.4,4,1.4,0),K(0,5.8,0,1.4,1.6,1.4,[.7,.05,.03]),S(0,3.8,.68,.5,.5,.12,GLAZE,7),[[.8,0],[-.8,0],[0,.8],[0,-.8]].map(([x,z])=>B(x,1.2,z,x?.6:.12,1.4,z?.6:.12,[.7,.05,.03])),K(0,.6,0,1,.8,1,[1,.5,.05],7)]]};
ITEMS.Palm=['#ffffff',[]];const PALM_H=7;
const flat=a=>typeof a[0]=='string'?[a]:a.flatMap(flat);for(const k in ITEMS)ITEMS[k][1]=flat(ITEMS[k][1]);
const lin=h=>[1,3,5].map(i=>(parseInt(h.slice(i,i+2),16)/255)**2.2);
let all={},undo=[],redo=[],sel=-1,open=false,cam=null,drag=null;try{all=JSON.parse(localStorage.getItem('ghh-props'))||{}}catch{}
const court=()=>document.body.classList.contains('mycourt'),uid=()=>window.netInfo().uid,owner=()=>window.mcOwner||uid(),map=()=>court()?'mc:'+owner()+':'+window.lodge.idx:window.parkInfo().map,
 room=()=>owner()==uid()?mine:(theirs[owner()]||(theirs[owner()]={lists:{}})).lists,
 list=()=>{if(!court())return all[map()]||(all[map()]=[]);const R=room(),i=window.lodge.idx;if(!R[i])R[i]=owner()==uid()&&key()?JSON.parse(JSON.stringify(all['mycourt'+i]||[])):[];return R[i]},
 setList=v=>{court()?room()[window.lodge.idx]=v:all[map()]=v},canEdit=()=>court()?owner()==uid()||!!key():!!key(),store=()=>{try{localStorage.setItem('ghh-props',JSON.stringify(all))}catch{}};
const key=()=>{try{return localStorage.getItem('ghh-admin')||''}catch{return''}};
let queued=new Set(),timer=0,sent=0,lastMap='';
let mine={},theirs={},secret='',asked='',scene=null;try{mine=JSON.parse(localStorage.getItem('ghh-mycourt'))||{};secret=localStorage.getItem('ghh-court-key')||'';if(!secret){secret=Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);localStorage.setItem('ghh-court-key',secret)}}catch{}
const keepMine=()=>{try{localStorage.setItem('ghh-mycourt',JSON.stringify(mine))}catch{}};
const sendCourt=(who,idx)=>{if(!window.net?.ready())return;const L=who==uid()?mine:theirs[who]?.lists;if(!L)return;window.net.send({t:'court',op:'set',uid:who,secret,key:key(),idx,list:L[idx]||[],cur:who==uid()?window.lodge.idx:undefined})};
window.onCourt=d=>{if(drag||[...queued].some(m=>m.startsWith('mc:'+d.uid+':')))return;
 if(d.uid==uid()){if(Object.keys(d.lists||{}).length){mine=d.lists;keepMine()}else for(const i in mine)sendCourt(uid(),+i)}
 else theirs[d.uid]={lists:d.lists||{},cur:d.cur};sel=-1;draw()};
// at most one send every 150 ms, so dragging shows live without flooding the server
const publish=()=>{timer=0;if(!window.net?.ready())return;for(const m of queued){if(m.startsWith('mc:')){const[,who,i]=m.split(':');sendCourt(who,+i)}else window.net.send({t:'admin',key:key(),cmd:'props',map:m,list:all[m]||[]})}queued.clear();sent=Date.now()};
const save=()=>{store();keepMine();if(!canEdit())return;queued.add(map());if(!timer)timer=setTimeout(publish,150)};
const older=window.onServer;window.onServer=d=>{older?.(d);if(d.t!='state'||drag||queued.size||(key()&&Date.now()-sent<800))return;
 const next=key()?{...all,...d.props}:d.props||{};if(JSON.stringify(next)==JSON.stringify(all))return;all=next;sel=-1;store();draw()};
const Y90=[0,0,-1,0,1,0,1,0,0],turn=(x,z,r)=>[[x,z],[z,-x],[-x,-z],[-z,x]][r];
const mul=(a,b)=>[0,1,2].flatMap(c=>[0,1,2].map(r=>a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2]));
window.drawProps=()=>{const mesh={B:cube,S:sphere,C:cyl,K:cone,W:cyl};
 list().forEach((o,n)=>{const it=ITEMS[o.t];if(!it)return;const col=lin(o.c);let R=identity3;for(let i=0;i<o.r;i++)R=mul(Y90,R);
  if(o.t=='Palm'){const h=PALM_H*o.s/5.37;if(cam)natDraw({nat:'palm',p:[o.x,0,o.z],S:[h,h,h],M:R,col},[cam.VP,cam.eye])}
  for(const[sh,x,y,z,w,h,d,c,id=6,st=0]of it[1]){const[a,b]=turn(x,z,o.r),p=[o.x+a*o.s,y*o.s,o.z+b*o.s];obj.use({style:st});
   if(id==4)drawObj(cube,p,(o.r%2?[d,h,w]:[w,h,d]).map(v=>v*o.s),4,identity3,c||col);
   else drawObj(mesh[sh],p,[w*o.s,h*o.s,d*o.s].map(v=>sh=='S'?v/2:v),id,sh=='W'?mul(R,[1,0,0,0,0,1,0,-1,0]):R,c||col)}
  if(open&&n==sel)drawObj(cyl,[o.x,.03,o.z],[2.5*o.s,.03,2.5*o.s],7,identity3,[1,.9,.1])})};
// every change goes through here so it can be undone
const snap=()=>{undo.push(JSON.stringify(list()));if(undo.length>60)undo.shift();redo=[]};
const change=fn=>{const o=list()[sel];if(!o)return;snap();fn(o);save();draw()};
const travel=(from,to)=>{if(!from.length)return;to.push(JSON.stringify(list()));setList(JSON.parse(from.pop()));sel=-1;save();draw()};
function add(t){const e=cam?.eye||[me.x,0,me.z+1],dx=me.x-e[0],dz=me.z-e[2],l=Math.hypot(dx,dz)||1;snap();
 list().push({t,x:me.x+dx/l*6,z:me.z+dz/l*6,r:0,s:1,c:ITEMS[t][0]});sel=list().length-1;save();draw()}
const css=document.head.appendChild(document.createElement('style'));
css.textContent=`#bopen{position:fixed;z-index:40;left:8px;top:calc(env(safe-area-inset-top,0px) + 110px)}#bbar{position:fixed;z-index:41;left:6px;right:6px;bottom:calc(env(safe-area-inset-bottom,0px) + 6px);background:#10162af0;border-radius:14px;padding:8px;color:#fff;font:700 13px system-ui}#bbar div{display:flex;gap:6px;overflow-x:auto;padding:3px 0;align-items:center}#bopen,#bbar button{flex:none;min-height:40px;padding:0 12px;border:0;border-radius:10px;background:#33407a;color:#fff;font:700 13px system-ui}#bbar input{flex:none;width:46px;height:40px}`;
const el_=(t,o={})=>Object.assign(document.createElement(t),o),btn=(t,f)=>el_('button',{type:'button',textContent:t,onclick:f});
const opener=document.body.appendChild(btn('🏗 Build',()=>{open=true;draw()})),bar=document.body.appendChild(el_('div',{id:'bbar'}));opener.id='bopen';bar.hidden=true;
const row=(...k)=>{const d=el_('div');d.append(...k);return d};
function draw(){bar.hidden=!open;bar.style.display=open?'':'none';if(!open)return;const o=list()[sel],keep=bar.firstChild?.scrollLeft||0;
 const tools=o?[...['#d62828','#f2b705','#2f7a24','#2a6fbb','#7b2cbf','#e8e8ee','#5c3317'].map(c=>{const b=btn('',()=>change(o=>o.c=c));b.style.background=c;b.style.width='36px';return b}),el_('input',{type:'color',value:o.c,onchange:e=>change(o=>o.c=e.target.value)})]:[el_('span',{textContent:'Tap an item to add it. Tap or drag one in the park.'})];
 bar.replaceChildren(row(...Object.keys(ITEMS).map(t=>btn('+ '+t,()=>add(t)))),row(...tools),
  row(btn('↶ Undo',()=>travel(undo,redo)),btn('↷ Redo',()=>travel(redo,undo)),...(o?[btn('Smaller',()=>change(o=>o.s=Math.max(.3,o.s/1.15))),btn('Bigger',()=>change(o=>o.s=Math.min(4,o.s*1.15))),btn('⟳ Turn',()=>change(o=>o.r=(o.r+1)%4)),btn('Copy',()=>{snap();list().push({...o,x:o.x+2,z:o.z+2});sel=list().length-1;save();draw()}),btn('🗑 Remove',()=>change(()=>{list().splice(sel,1);sel=-1}))]:[]),btn('Done',()=>{open=false;sel=-1;draw()})));
 bar.firstChild.scrollLeft=keep}
// screen point to ground point, from the camera matrix
function ground(px,py){const m=cam.VP,h=[0,1,3].map(r=>[m[r],m[8+r],m[12+r]]),v=[px/innerWidth*2-1,1-py/innerHeight*2,1];
 const det=a=>a[0][0]*(a[1][1]*a[2][2]-a[1][2]*a[2][1])-a[0][1]*(a[1][0]*a[2][2]-a[1][2]*a[2][0])+a[0][2]*(a[1][0]*a[2][1]-a[1][1]*a[2][0]),D=det(h);
 const[x,z,w]=[0,1,2].map(c=>det(h.map((r,i)=>r.map((a,j)=>j==c?v[i]:a)))/D);return w>0?[x/w,z/w]:null}
const world=drawWorld;drawWorld=(c,s)=>{cam=c;world(c,s);if(court()){obj.use({VP:c.VP,eye:c.eye,ball:s.ball,pl:s.a,pl2:s.b,style:0});window.drawProps()}};
addEventListener('pointerdown',e=>{if(!open||!cam||e.target.id!='c')return;let best=-1,near=70;
 list().forEach((o,i)=>{for(const y of[0,1.2*o.s,3*o.s]){const p=cam.project([o.x,y,o.z]);if(!p)continue;const d=Math.hypot(p[0]-e.clientX,p[1]-e.clientY);if(d<near){near=d;best=i}}});
 if(best<0)return;e.preventDefault();e.stopImmediatePropagation();sel=best;const g=ground(e.clientX,e.clientY),o=list()[best];
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:g?o.x-g[0]:0,dz:g?o.z-g[1]:0,moved:false};draw()},true);
addEventListener('pointermove',e=>{if(!drag||e.pointerId!=drag.id)return;e.stopImmediatePropagation();
 if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;const g=ground(e.clientX,e.clientY),o=list()[sel];if(!g||!o)return;
 if(!drag.moved){snap();drag.moved=true}o.x=Math.max(-75,Math.min(75,g[0]+drag.dx));o.z=Math.max(-55,Math.min(95,g[1]+drag.dz));save()},true);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(!drag||e.pointerId!=drag.id)return;e.stopImmediatePropagation();if(drag.moved)save();drag=null;draw()},true);
setInterval(()=>{const park=(game.mode=='mypark'||court())&&!selecting;
 // ask for the owner's court on the way in; visitors see the scene the owner picked
 if(court()&&window.lodge){const who=owner();if(asked!=who&&window.net?.ready()){asked=who;window.net.send({t:'court',op:'get',uid:who})}
  if(who!=uid()){const c=theirs[who]?.cur;if(c!=null){if(scene==null)scene=window.lodge.idx;window.lodge.idx=c}}
  else if(window.lodge.idx!==sendCourt.scene&&asked){sendCourt.scene=window.lodge.idx;sendCourt(uid(),window.lodge.idx)}}
 else{asked='';if(scene!=null&&window.lodge){window.lodge.idx=scene;scene=null}}opener.style.top=court()?'calc(env(safe-area-inset-top,0px) + 160px)':'';if(map()!=lastMap){lastMap=map();sel=-1;undo=[];redo=[];if(open)draw()}opener.hidden=!park||open||!canEdit();if(queued.size&&!timer)publish();if((!park||!canEdit())&&open){open=false;sel=-1;draw()}},300);
// the ball waits for the backflip to finish
const poss=endPossession;endPossession=(...a)=>{if(!window.flipping?.())return poss(...a)};
css.textContent+='html body #pad button[data-a=shoot],html body #pad button[data-a=dunk]{display:block!important}html body #pad button.pick{width:34px!important;height:30px!important;opacity:.75;font-size:15px!important}';
})();

'use strict';
// MyPLAYER / Locker Room: the main menu slides away, then a 2K-style loadout screen with cards and rows.
(()=>{
const css=document.createElement('style');css.textContent=`#gm{transition:transform .45s cubic-bezier(.6,0,.3,1),opacity .35s}
body.away #gm{transform:translateX(-110%);opacity:0;visibility:hidden;transition:transform .45s cubic-bezier(.6,0,.3,1),opacity .35s,visibility 0s .45s}
body.away #gm *{pointer-events:none!important}
body.away #top{display:none}
#panel:not([hidden]){z-index:35;animation:rise .4s ease-out;height:58%;border-radius:0;background:linear-gradient(180deg,#14161ef2,#0a0b10f7);border-top:3px solid #e0243a;color:#fff;font-family:Montserrat,Inter,system-ui,sans-serif}
@keyframes rise{from{translate:0 100%}to{translate:0 0}}
#panel .bar h2{font:italic 900 24px 'Big Shoulders Display',system-ui;text-transform:uppercase}
#panel #back{border:0;border-radius:4px;background:#e0243a;color:#fff;font-weight:800;padding:9px 16px}
#panel #tabs{gap:16px;border-bottom:1px solid #fff2;padding:6px 0 0}
#panel #tabs button{flex:none;background:none;border:0;border-bottom:3px solid transparent;border-radius:0;color:#aab;font:700 14px Montserrat,system-ui;padding:8px 2px}
#panel #tabs button.on{color:#fff;border-bottom-color:#fff;background:none}
#panel #pbody{padding-top:8px}
.cols{display:flex;gap:8px;align-items:flex-start;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:8px}
.col{flex:0 0 82%;scroll-snap-align:start;background:#1b1e29;border:1px solid #fff1;padding:10px 8px}
@media(orientation:landscape){#panel:not([hidden]){height:auto;width:min(64%,760px)}.col{flex:1 0 200px}}
.col h3{margin:0;font:900 17px 'Big Shoulders Display',system-ui;letter-spacing:.5px;text-transform:uppercase}
.col>p{margin:2px 0 8px;font-size:11px;color:#9aa}
#panel .slot{display:block;width:100%;text-align:left;margin:4px 0;padding:6px 8px;border:2px solid transparent;border-radius:0;background:#282c3a;color:#fff}
#panel .slot small{display:block;font-size:10px;color:#aab}
#panel .slot b{display:block;margin-top:3px;background:#0b0c12;padding:4px 6px;font-size:12px;text-transform:uppercase}
#panel .slot:active,#panel .slot.on{background:#35f2c8;border-color:#35f2c8;color:#06110e}
#panel .slot.on small,#panel .slot:active small{color:#06110e}#panel .slot.on b,#panel .slot:active b{color:#fff}
.col .row{margin:6px 0}
.col .moveset .chips button{font-size:12px;padding:7px 9px}
#pick{position:absolute;inset:auto 0 0 0;max-height:82%;display:flex;flex-direction:column;background:#0d0f16;border-top:3px solid #35f2c8;padding:10px 12px calc(env(safe-area-inset-bottom,0px) + 10px);z-index:5}
#pick .list{overflow-y:auto;touch-action:pan-y;flex:1}
#pick .done{margin-top:8px;border:0;background:#e0243a;color:#fff;font-weight:800;padding:12px;border-radius:30px}`;
document.head.append(css);
const panel=$('panel');
const closePick=()=>$('pick')?.remove();
// the menu stays gone for as long as any screen opened from it is up
let leaving=false;
const sync=()=>{const up=leaving||!panel.hidden||!!$('mk')||!!($('roster')&&!$('roster').hidden);document.body.classList.toggle('away',up);if(panel.hidden)closePick()};
const watch=new MutationObserver(sync);
watch.observe(panel,{attributes:true,attributeFilter:['hidden']});if($('roster'))watch.observe($('roster'),{attributes:true,attributeFilter:['hidden']});
watch.observe(document.body,{childList:true});
for(const t of $('carousel').children){const n=t.querySelector('b')?.textContent;if(n!='MyPLAYER'&&n!='Locker Room')continue;const go=t.onclick;
 t.onclick=e=>{if(leaving)return;leaving=true;sync();
  setTimeout(()=>{leaving=false;try{go.call(t,e)}finally{sync()}},450)}}
// one row: what the slot is and what is in it; tapping opens the list
const slot=(title,value,open)=>el('button',{type:'button',className:'slot',onclick:open},el('small',{textContent:title}),el('b',{textContent:value}));
const card=(title,sub,...kids)=>el('div',{className:'col'},el('h3',{textContent:title}),el('p',{textContent:sub}),...kids);
function chooser(title,options,current,choose){closePick();
 const list=el('div',{className:'list'}),draw=()=>list.replaceChildren(...options().map(([id,name])=>el('button',{type:'button',className:'slot'+(id===current()?' on':''),onclick:()=>{choose(id);draw()}},el('b',{textContent:name}))));
 draw();panel.append(el('div',{id:'pick'},el('h3',{textContent:title,style:'margin:0 0 6px'}),list,el('button',{type:'button',className:'done',textContent:'Done',onclick:()=>{closePick();renderTab()}})))}
function dunkRow(){const names=()=>myDunks().map(i=>DUNKS[i].name);
 return slot('Dunk packages',names().length>1?names().length+' selected':names()[0]??'Mix (all)',()=>{setPreview('dunk');closePick();
  const list=el('div',{className:'list'}),draw=()=>list.replaceChildren(...Object.entries(DUNKS).map(([id,d])=>el('button',{type:'button',className:'slot'+(myDunks().includes(id)?' on':''),onclick:()=>{const s=myDunks(),n=s.includes(id)?s.filter(x=>x!==id):[...s,id];
   try{localStorage.setItem('ghh.dunks',JSON.stringify(n))}catch{}profile.animations.dunk='mix';changed();setPreview('dunk');draw()}},el('b',{textContent:(myDunks().includes(id)?'✓ ':'')+d.name}))));
  draw();panel.append(el('div',{id:'pick'},el('h3',{textContent:'Dunk packages: tap as many as you want',style:'margin:0 0 6px'}),list,el('button',{type:'button',className:'done',textContent:'Done',onclick:()=>{closePick();renderTab()}})))})}
function layupRow(){const names=()=>myLayups().map(i=>LAYUPS[i].name);
 return slot('Layup packages',names().length>1?names().length+' selected':names()[0]??(LAYUPS[profile.animations.layup]?.name||'Finger Roll'),()=>{setPreview('layup');closePick();
  const list=el('div',{className:'list'}),draw=()=>list.replaceChildren(...Object.entries(LAYUPS).map(([id,d])=>el('button',{type:'button',className:'slot'+(myLayups().includes(id)||(!myLayups().length&&profile.animations.layup==id)?' on':''),onclick:()=>{const s=myLayups(),n=s.includes(id)?s.filter(x=>x!==id):[...s,id];
   try{localStorage.setItem('ghh.layups',JSON.stringify(n))}catch{}profile.animations.layup=n[0]||'finger';changed();setPreview('layup');draw()}},el('b',{textContent:(myLayups().includes(id)?'✓ ':'')+d.name}))));
  draw();panel.append(el('div',{id:'pick'},el('h3',{textContent:'Layup packages: tap as many as you want',style:'margin:0 0 6px'}),list,el('button',{type:'button',className:'done',textContent:'Done',onclick:()=>{closePick();renderTab()}})))})}
function jumpShotRow(){return slot('Jump Shot',JUMPSHOTS[profile.animations.jumpShot]?.name||'Classic Set Shot',()=>{setPreview('shot');chooser('Jump Shot',()=>Object.entries(JUMPSHOTS).map(([id,o])=>[id,o.name]),()=>profile.animations.jumpShot,id=>{profile.animations.jumpShot=id;changed();setPreview('shot')})})}
function animations(body){const T=DATA.anims,an=()=>profile.animations;
 const row=(title,key,table,pv)=>slot(title,T[table][an()[key]]?.name??an()[key],()=>{setPreview(pv);chooser(title,()=>Object.entries(T[table]).map(([id,o])=>[id,o.name]),()=>an()[key],id=>{an()[key]=id;changed();setPreview(pv)})});
 const blend=slider('Release blend',an().releaseBlend,0,1,.05,v=>`${Math.round(v*100)}% #2`,v=>{an().releaseBlend=v;changed();if(game.preview.kind!='shot')setPreview('shot')});
 body.append(el('div',{className:'cols'},
  card('Scoring Moves','Your jump shot, dunks and layups.',jumpShotRow(),row('Jumpshot base','jumpBase','jumpBase','shot'),row('Upper release 1','release1','release','shot'),row('Upper release 2','release2','release','shot'),blend,dunkRow(),layupRow()),
  card('Playmaking Moves','Ball handling and size-ups.',row('Dribble style','dribbleStyle','dribbleStyle','dribble'),row('Signature size-up','sizeUp','sizeUp','sizeup')),
  card('In-Game Celebrations','What happens on a green.',slot('Green celebration',backflipMove.on()&&window.myLevel()>=4?'Backflip':T.celebration[an().celebration]?.name??an().celebration,()=>{setPreview('celebrate');chooser('Green celebration',()=>[...Object.entries(T.celebration).map(([id,o])=>[id,o.name]),...(window.myLevel()>=4?[['backflip',backflipMove.label()]]:[])],()=>backflipMove.on()?'backflip':an().celebration,id=>{
     if(id=='backflip')backflipMove.set(true);else{backflipMove.set(false);an().celebration=id;changed();setPreview('celebrate')}header()})}),row('Green effect','greenFx','greenFx','shot'),row('Shot meter','meter','meter','shot'))))}
const NAMES={top:'Tops',bottom:'Bottoms',socks:'Socks',shoes:'Sneakers',sleeve:'Sleeve',head:'Headwear',extra:'Accessories'};
function clothes(body,slots){body.append(el('div',{className:'cols'},...slots.map(s=>{const items=DATA.clothing[s],cur=profile.equipped[s],it=items[cur];
 const owned=(id,x)=>(me.character.model=='custom'&&!window.CFG?.chargeClothes)||!x.price||profile.owned.includes(id),label=(id,x)=>owned(id,x)?x.name:`${x.name} (${x.price} VC)`;
 const rows=[slot('Equipped',it.name,()=>chooser(NAMES[s],()=>Object.entries(items).filter(([id,x])=>!x.drip||profile.owned.includes(id)||id==profile.equipped[s]).map(([id,x])=>[id,label(id,x)]),()=>profile.equipped[s],id=>{const x=items[id];
   if(!owned(id,x)){if(profile.vc<x.price){flash('Not enough VC');return}profile.vc-=x.price;profile.owned.push(id)}profile.equipped[s]=id;changed(true)}))];
 if(profile.colors[cur])rows.push(el('div',{className:'row'},el('label',{textContent:'Colorway'}),...profile.colors[cur].map((c,i)=>el('input',{type:'color',value:c,'aria-label':['Main','Trim','Accent'][i]+' color',oninput:e=>{profile.colors[cur][i]=e.target.value;changed()}}))),
  slot('Material',DATA.fabrics[profile.fabrics[cur]],()=>chooser('Material',()=>DATA.fabrics.map((n,i)=>[i,n]),()=>profile.fabrics[cur],i=>{profile.fabrics[cur]=i;changed()})));
 return card(NAMES[s],'Tap to change.',...rows)})))}
const SLOTS={Tops:['top'],Bottoms:['bottom','socks'],Kicks:['shoes'],Extras:['sleeve','head','extra']};
const old=renderTab;renderTab=()=>{closePick();const body=$('pbody'),mine=ui.screen=='builder'||ui.screen=='locker';
 if(!mine||!(ui.tab=='Animations'||SLOTS[ui.tab]))return old();
 const top=body.scrollTop,x=body.querySelector('.cols')?.scrollLeft||0,tab=body.dataset.tab;body.replaceChildren();
 ui.tab=='Animations'?animations(body):clothes(body,SLOTS[ui.tab]);
 body.dataset.tab=ui.tab;body.scrollTop=tab==ui.tab?top:0;const c=body.querySelector('.cols');if(tab==ui.tab)c.scrollLeft=x};
// the dribble move list is added by the mocap package afterwards: keep it inside the Playmaking card
new MutationObserver(()=>{const b=$('pbody'),m=b.querySelector(':scope>.moveset'),c=b.querySelectorAll('.col')[1];if(m&&c)c.append(m)}).observe($('pbody'),{childList:true});
sync();
})();

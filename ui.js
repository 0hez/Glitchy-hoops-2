'use strict';
// Menu front end: tile carousel, MyPLAYER builder, locker room and save/load.
function el(tag,props={},...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(props))k in e?e[k]=v:e.setAttribute(k,v);e.append(...kids);return e}
const ui={screen:'home',tab:'',view:'hero'};
// Arcade: a 1v1 to whatever score you type in
function arcade(){const input=el('input',{type:'number',min:1,max:999,value:15,inputMode:'numeric','aria-label':'Target score'}),box=el('div',{id:'arcadebox'});
 box.style.cssText='position:fixed;inset:0;z-index:60;display:flex;flex-direction:column;gap:12px;align-items:center;justify-content:center;background:#000c';
 input.style.cssText='width:140px;font-size:32px;text-align:center';
 box.append(el('b',{textContent:'Play to what score?'}),input,el('button',{type:'button',textContent:'Start',onclick:()=>{const n=clamp(Math.round(+input.value)||15,1,999);box.remove();play('park',n)}}),el('button',{type:'button',textContent:'Back',onclick:()=>box.remove()}));document.body.append(box)}
const TILES=[['Arcade','Pick your own target score','#ff3df0',()=>arcade()],['MyCAREER','Rookie Night: first to 21','#ff7a2f',()=>play('career')],['Park 1v1','Beat your rival to 11','#c4122f',()=>play('park')],
 ['Practice Court','Free shootaround','#3ddc6e',()=>play('practice')],['MyPLAYER','Body, face, attributes, signatures','#8a5cff',()=>openPanel('builder')],
 ['Locker Room','Fits, kicks and colorways','#1fb6c9',()=>openPanel('locker')],['Courts','Four parks, four times of day','#4aa8ff',()=>openPanel('courts')],['Save / Load','Your player as JSON','#ffd23f',()=>openPanel('save')]];
function header(){const G=window.GHH,id=me.character.model;if(id=='custom')$('who').replaceChildren(el('b',{textContent:CHARS[id]}),el('em',{textContent:'Fully custom'}));else if(G&&CHARS[id]){const l=G.level(id);
 $('who').replaceChildren(el('b',{textContent:CHARS[id]}),el('em',{textContent:l.name}),G.bar(l.frac),el('small',{textContent:l.text}))}$('vc').textContent=`${profile.vc} VC`}
function show(screen){ui.screen=screen;$('top').hidden=screen=='play';$('carousel').hidden=screen!='home';$('panel').hidden=screen=='home'||screen=='play';$('hud').hidden=screen!='play';$('end').hidden=true;header()}
function play(mode,target=0){arcadeTarget=target;unlockAudio();sfx.ui();show('play');startMode(mode)}
function goHome(){show('home');ui.view='hero';enterMenu()}
for(const[title,sub,hue,go]of TILES){const t=el('button',{className:'tile',type:'button'},el('b',{textContent:title}),el('span',{textContent:sub}));t.style.setProperty('--hue',hue);
 t.onpointermove=e=>{const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;t.style.setProperty('--ry',x*14+'deg');t.style.setProperty('--rx',-y*12+'deg');t.style.setProperty('--px',x*30+'px');t.style.setProperty('--py',y*24+'px')};
 t.onpointerleave=t.onpointercancel=()=>{for(const p of['--ry','--rx','--px','--py'])t.style.removeProperty(p)};
 t.onclick=()=>{if(!dragged){unlockAudio();sfx.ui();go()}};$('carousel').append(t)}
// mouse drag scrolling (touch scrolls natively)
let drag=null,dragged=false;
$('carousel').onpointerdown=e=>{dragged=false;if(e.pointerType=='mouse')drag={x:e.clientX,s:$('carousel').scrollLeft}};
addEventListener('pointermove',e=>{if(drag){const d=e.clientX-drag.x;if(abs(d)>6)dragged=true;$('carousel').scrollLeft=drag.s-d}});
addEventListener('pointerup',()=>drag=null);
const PANELS={builder:{title:'MyPLAYER',tabs:{Body:['hero','idle'],Face:['face','idle'],Attributes:['hero','dribble'],Animations:['anim','shot']}},
 locker:{title:'Locker Room',tabs:{Tops:['torso','idle'],Bottoms:['legs','idle'],Kicks:['feet','idle'],Extras:['torso','idle'],Jersey:['back','idle']}},
 courts:{title:'Courts',tabs:{Parks:['court','idle']}},
 save:{title:'Save / Load',tabs:{Player:['court','idle']}}};
function openPanel(name){show(name);$('ptitle').textContent=PANELS[name].title;$('tabs').replaceChildren(...Object.keys(PANELS[name].tabs).map(t=>el('button',{type:'button',textContent:t,onclick:()=>openTab(t)})));openTab(Object.keys(PANELS[name].tabs)[0])}
function openTab(t){ui.tab=t;const[view,pv]=PANELS[ui.screen].tabs[t];ui.view=view;game.turn=view=='back'?PI:0;game.turnV=0;setPreview(pv);
 for(const b of $('tabs').children)b.className=b.textContent==t?'on':'';$('pbody').scrollTop=0;renderTab()}
function changed(rebuild){clampAttributes(profile);if(rebuild)me.character.build(profile);saveProfile();header()}
function slider(label,value,lo,hi,step,fmt,set){const out=el('output',{textContent:fmt(value)}),inp=el('input',{type:'range',min:lo,max:hi,step,value,'aria-label':label});
 inp.oninput=()=>{const v=set(+inp.value)??+inp.value;inp.value=v;out.textContent=fmt(v)};return el('div',{className:'row'},el('label',{textContent:label}),inp,out)}
function chips(options,current,pick){return el('div',{className:'chips'},...options.map(([id,text])=>el('button',{type:'button',textContent:text,className:id===current?'on':'',onclick:()=>pick(id)})))}
function group(title,...kids){return el('div',{},el('div',{className:'row'},el('b',{textContent:title})),...kids)}
function swatches(list,current,pick){return el('div',{className:'chips'},...list.map(c=>{const b=el('button',{type:'button',className:'sw'+(c==current?' on':''),'aria-label':c,onclick:()=>pick(c)});b.style.background=c;return b}))}
const feet=cm=>`${floor(cm/2.54/12)}'${Math.round(cm/2.54)%12}"`;
function renderTab(){
 const p=profile,body=$('pbody'),top=body.scrollTop,add_=(...n)=>body.append(...n);body.replaceChildren();
 const redo=rebuild=>{changed(rebuild);renderTab()};
 if(ui.tab=='Parks')add_(el('div',{className:'cap',textContent:'Used by Park 1v1, MyCAREER and Practice.'}),chips(Object.entries(DATA.courts).map(([id,c])=>[id,c.name]),p.court,id=>{p.court=id;setCourt(id);redo()}),el('button',{type:'button',textContent:`Join ${DATA.courts[p.court].name}`,onclick:()=>play('practice')}));
 if(ui.tab=='Body'){
  const reach=el('div',{className:'cap'}),note=()=>{const d=me.character.dims;reach.textContent=`Standing reach ${(d.reach*100).toFixed(0)} cm. Mesh: ${Math.round(me.character.triangles)} triangles, ${me.character.drawCalls} draw calls.`};
  for(const[k,label,fmt]of[['heightCm','Height',v=>feet(v)],['weightKg','Weight',v=>`${Math.round(v*2.2046)} lb`],['wingspanCm','Wingspan',feet],['shoulder','Shoulders',v=>`${Math.round(v*100)}%`],['muscle','Muscle',v=>`${Math.round(v*100)}%`]]){
   const[lo,hi]=DATA.body[k];add_(slider(label,p.body[k],lo,hi,hi>2?1:.01,fmt,v=>{p.body[k]=v;changed(true);note()}))}
  add_(reach);note();
  add_(group('Skin',swatches(DATA.skins,p.look.skin,c=>{p.look.skin=c;redo()})),group('Hair',chips(DATA.hair.map((n,i)=>[i,n]),p.look.hair,i=>{p.look.hair=i;redo(true)}),el('div',{className:'row'},el('label',{textContent:'Hair color'}),el('input',{type:'color',value:p.look.hairColor,'aria-label':'Hair color',oninput:e=>{p.look.hairColor=e.target.value;changed()}})),swatches(['#0b0807','#17110e','#3a2416','#6b3f1f','#a86a2c','#d9b45f','#e8e2d4','#8f1d1d','#1f4fbf','#7a2fb0'],p.look.hairColor,c=>{p.look.hairColor=c;redo()})))}
 if(ui.tab=='Face')for(const k of DATA.face)add_(slider(k[0].toUpperCase()+k.slice(1),p.face[k],-1,1,.05,v=>v.toFixed(2),v=>{p.face[k]=v;changed()}));
 if(ui.tab=='Attributes'){
  const cost=window.CFG?.point||25;
  add_(el('div',{style:'font:900 20px system-ui;text-align:center;padding:6px',textContent:`${p.vc} VC  ·  ${cost} VC per point`}));
  for(const[k,a]of Object.entries(DATA.attributes)){const cap=attrCap(p,k),v=p.attributes[k],room=Math.max(0,Math.min(cap-v,Math.floor(p.vc/cost)));
   const up=(label,n)=>el('button',{type:'button',textContent:label,disabled:n<1,style:'flex:1;min-height:46px;font:800 16px system-ui;touch-action:manipulation',onclick:()=>{p.attributes[k]+=n;p.vc-=cost*n;redo()}});
   add_(el('div',{style:'padding:8px 0;border-bottom:1px solid #fff3'},
    el('b',{style:'display:block;margin-bottom:6px',textContent:`${a.name}: ${v} / ${cap}${v>=cap?'  (maxed for this body)':p.vc<cost?'  (not enough VC)':''}`}),
    el('div',{style:'display:flex;gap:8px'},up('+1',Math.min(1,room)),up('+5',room>=5?5:0),up('Max',room))))}
  add_(group('Badges',...Object.entries(DATA.badges).map(([id,b])=>{const t=badge(p,id),m=badgeTier(attrCap(p,b.attr)),name=i=>i<0?'Locked':DATA.badgeTiers[i][0];
   return el('div',{className:'row'},el('label',{textContent:b.name}),el('span',{className:'tier',textContent:name(t)}),el('span',{className:'cap',textContent:`max ${name(m)}. ${b.info}`}))})))}
 if(ui.tab=='Animations'){const an=p.animations,T=DATA.anims;
  // My Player buys each animation once with VC
  const paid=false,free=defaultProfile().animations,has=(key,id)=>!paid||key=='meter'||free[key]==id||p.owned.includes(`a:${key}:${id}`);
  const pick=(title,key,table,pv)=>group(title,chips(Object.entries(table).map(([id,o])=>[id,has(key,id)?o.name:`${o.name} (300 VC)`]),an[key],id=>{if(!has(key,id)){if(p.vc<300){flash('Not enough VC');return}p.vc-=300;p.owned.push(`a:${key}:${id}`)}an[key]=id;setPreview(pv);redo()}));
  add_(pick('Jumpshot base','jumpBase',T.jumpBase,'shot'),pick('Upper release 1','release1',T.release,'shot'),pick('Upper release 2','release2',T.release,'shot'),
   slider('Release blend',an.releaseBlend,0,1,.05,v=>`${Math.round(v*100)}% #2`,v=>{an.releaseBlend=v;changed();if(game.preview.kind!='shot')setPreview('shot')}),
   pick('Dribble style','dribbleStyle',T.dribbleStyle,'dribble'),pick('Signature size-up','sizeUp',T.sizeUp,'sizeup'),group('Dunk package (tap all you want)',el('div',{style:'display:flex;flex-wrap:wrap;gap:6px'},...Object.entries(DUNKS).map(([id,d])=>{const b=el('button',{type:'button',textContent:d.name,style:'min-height:44px;padding:0 12px;border-radius:8px;border:2px solid '+(myDunks().includes(id)?'#7ef0cc':'#555')+';background:#222;color:#fff',onclick:()=>{const s=myDunks(),n=s.includes(id)?s.filter(x=>x!=id):[...s,id];try{localStorage.setItem('ghh.dunks',JSON.stringify(n))}catch{}an.dunk='mix';redo()}});return b}))),0&&pick('','dunk',T.dunk,'dunk'),
   pick('Green celebration','celebration',T.celebration,'celebrate'),pick('Green effect','greenFx',T.greenFx,'shot'),pick('Shot meter','meter',T.meter,'shot'))}
 const slotsFor={Tops:['top'],Bottoms:['bottom','socks'],Kicks:['shoes'],Extras:['sleeve','head','extra']}[ui.tab];
 if(slotsFor)for(const slot of slotsFor){
  const owned=(id,it)=>(me.character.model=='custom'&&!window.CFG?.chargeClothes)||!it.price||p.owned.includes(id),cur=p.equipped[slot];
  add_(group({top:'Tops',bottom:'Bottoms',socks:'Socks',shoes:'Sneakers',sleeve:'Sleeve',head:'Headwear',extra:'Accessories'}[slot],
   chips(Object.entries(DATA.clothing[slot]).filter(([id,it])=>!it.drip||p.owned.includes(id)||id==cur).map(([id,it])=>[id,owned(id,it)?it.name:`${it.name} (${it.price} VC)`]),cur,id=>{const it=DATA.clothing[slot][id];
    if(!owned(id,it)){if(p.vc<it.price){flash('Not enough VC');return}p.vc-=it.price;p.owned.push(id)}p.equipped[slot]=id;redo(true)})));
  if(p.colors[cur])add_(el('div',{className:'row'},el('label',{textContent:'Colorway'}),...p.colors[cur].map((c,i)=>el('input',{type:'color',value:c,'aria-label':['Main','Trim','Accent'][i]+' color',oninput:e=>{p.colors[cur][i]=e.target.value;changed()}}))),
   el('div',{className:'row'},el('label',{textContent:'Material'}),chips(DATA.fabrics.map((n,i)=>[i,n]),p.fabrics[cur],i=>{p.fabrics[cur]=i;redo()})))}
 if(ui.tab=='Jersey'){
  if(p.equipped.top=='hoodie')add_(el('div',{className:'cap',textContent:'Name and number show on the jersey and tee, and on the hoodie body.'}));
  add_(el('div',{className:'row'},el('label',{textContent:'Name'}),el('input',{type:'text',value:p.name,maxLength:12,'aria-label':'Name',oninput:e=>{p.name=e.target.value.replace(/[^\w .'-]/g,'').toUpperCase()||'ROOKIE';me.character.paintNames();changed()}})),
   el('div',{className:'row'},el('label',{textContent:'Number'}),el('input',{type:'number',value:p.number,min:0,max:99,'aria-label':'Number',oninput:e=>{p.number=clamp(Math.round(+e.target.value||0),0,99);me.character.paintNames();changed()}})))}
 if(ui.tab=='Player'){
  const box=el('textarea',{value:JSON.stringify(p),'aria-label':'Save data'});
  const load=text=>{try{profile=sanitize(JSON.parse(text))}catch{flash('That is not valid JSON');return}me.profile=profile;setCourt(profile.court);me.character.build(profile);saveProfile();header();renderTab();flash('Player loaded','#3ddc6e')};
  add_(el('div',{className:'cap',textContent:'Your player saves on this device by itself. Copy or download this to move it.'}),box,
   el('div',{className:'row'},el('button',{type:'button',textContent:'Copy',onclick:()=>navigator.clipboard?.writeText(box.value).then(()=>flash('Copied'),()=>box.select())}),
    el('button',{type:'button',textContent:'Download',onclick:()=>{const a=el('a',{href:URL.createObjectURL(new Blob([box.value],{type:'application/json'})),download:'myplayer.json'});a.click();URL.revokeObjectURL(a.href)}}),
    el('button',{type:'button',textContent:'Load from box',onclick:()=>load(box.value)})),
   el('div',{className:'row'},el('label',{textContent:'Load file'}),el('input',{type:'file',accept:'.json,application/json','aria-label':'Load file',onchange:e=>e.target.files[0]?.text().then(load)})))}
 body.scrollTop=top}
$('back').onclick=()=>{sfx.ui();goHome()};$('quit').onclick=$('leave').onclick=goHome;
$('again').onclick=()=>{$('end').hidden=true;startMode(game.mode)};

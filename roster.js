'use strict';
// MyPLAYER roster: every character keeps its own build, moves and colours.
(()=>{
const KEY='ghh-chars',KEEP=['name','number','body','attributes','animations'];
let store={};try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
const copy=o=>JSON.parse(JSON.stringify(o)),base=copy(profile),rivalBase=copy(rival.profile);
let editing=store.last||null;
const LV=[['1',0],['2A',1],['2B',2],['3',4],['4',6],['5',9],['6',12]],user=me.character;
for(const id in CHARS){const s=store[id]||(store[id]={});if(!s.sig){delete s.body;delete s.animations;s.sig=1}}persist();
const sigBase=(id,fb)=>({...copy(fb),body:{...DATA.models[id].body},animations:{...fb.animations,...DATA.models[id].anim}});
const unlocked=(id,i)=>window.DEV?.on('unlockAll')||(store[id].wins||0)>=LV[i][1];
function looks(id){const[a,b,c]=DATA.models[id].colors;return[{},{shirt:a},{shirt:a,pants:b},{shirt:b,pants:b,shoes:c},{shirt:c,pants:'#15151a',shoes:a,hair:a},{skin:'#5c3a28',hair:'#0c0a09',shirt:'#111116',pants:a,shoes:'#f4f4f4'},store[id].tint||{}].map((l,i)=>window.GHH.mods?.looks[id]?.[i]||l)}
window.GHH={store,persist,LV,looks,unlocked};
function apply(actor,id,fallback){const s=store[id]||{},p=sanitize({...sigBase(id,fallback),...copy(s)});
 for(const k of KEEP)actor.profile[k]=p[k];actor.character.build(actor.profile);actor.character.loaded=id}
window.usePlayer=id=>{apply(me,id,base);me.character.model=id;loadModel(id)};
window.keepPlayer=()=>{const id=me.character.loaded,s=store[id]||(store[id]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()};
const oldSave=saveProfile;saveProfile=()=>{if(editing&&game.mode=='menu'&&ui.screen=='builder'){const s=store[editing]||(store[editing]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()}oldSave()};
const oldDraw=c=>{const d=c.draw;c.draw=(...a)=>{const i=c.previewLook??c.devLook??(c===user?store[c.model]?.look||0:c.pickLook||0);tintFor=store[c.model]?looks(c.model)[i]:{};d(...a)}};oldDraw(me.character);oldDraw(rival.character);
// the chosen players bring their own saved setup into the game
document.addEventListener('click',e=>{if(e.target.closest('#sel [data-a="go"]')){const r=rival;apply(me,me.character.model,base);apply(r,r.character.model,rivalBase)}},false);
const box=el('div',{id:'roster',hidden:true});document.body.append(box);
document.head.insertAdjacentHTML('beforeend',`<style>#roster{position:fixed;inset:0;z-index:45;overflow:auto;background:linear-gradient(#2b2350,#0c0e10);color:#fff;font:800 14px system-ui;text-align:center;padding:calc(12px + env(safe-area-inset-top)) 12px 30px}#roster[hidden]{display:none}#roster div{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}#roster button{background:#ffffff18;border:2px solid #8a5cff;border-radius:10px;color:#fff;padding:6px;font:inherit}#roster img{width:100%;height:20vh;object-fit:contain}</style>`);
function choose(){box.replaceChildren(el('h2',{textContent:'Select a player to edit'}),el('div',{},...Object.keys(CHARS).map(id=>el('button',{type:'button',onclick:()=>edit(id)},el('img',{src:id+'_card.png',alt:''}),el('span',{textContent:CHARS[id]})))),el('button',{type:'button',textContent:'Back',onclick:()=>{box.hidden=true}}));box.hidden=false}
const oldOpen=openPanel;
function edit(id){box.hidden=true;editing=store.last=id;persist();apply(me,id,base);me.character.model=id;loadModel(id);oldOpen('builder');$('ptitle').textContent=CHARS[id]}
openPanel=n=>n=='builder'?choose():oldOpen(n);
delete PANELS.builder.tabs.Face;PANELS.builder.tabs.Colors=['hero','idle'];
const PARTS=[['skin','Skin','#8a5433'],['shirt','Shirt / top','#c4122f'],['pants','Pants','#1c2a4a'],['shoes','Shoes','#f4f4f4'],['hair','Hair','#17110e']];
const oldTab=renderTab;renderTab=()=>{if(ui.screen=='looks')return looksTab();if(ui.tab!='Colors')return oldTab();
 if(!unlocked(editing,6))return $('pbody').replaceChildren(el('div',{className:'cap',textContent:`Custom colors are Level 6. Win ${LV[6][1]-(store[editing].wins||0)} more games with ${CHARS[editing]} to unlock.`}));
 store[editing].look=6;
 const s=store[editing]||(store[editing]={}),t=s.tint||(s.tint={});
 $('pbody').replaceChildren(...PARTS.map(([k,label,d])=>el('div',{className:'row'},el('label',{textContent:label}),el('input',{type:'color',value:t[k]||d,'aria-label':label,oninput:e=>{t[k]=e.target.value;persist()}}),el('button',{type:'button',textContent:'Original',onclick:()=>{delete t[k];persist();renderTab()}}))))};
PANELS.looks={title:'Unlocks',tabs:Object.fromEntries(Object.values(CHARS).map(n=>[n,['hero','dribble']]))};
function looksTab(){const id=Object.keys(CHARS).find(i=>CHARS[i]==ui.tab),s=store[id],wins=s.wins||0;
 if(user.model!=id){apply(me,id,base);user.model=id;loadModel(id);header()}
 const T=DATA.anims,an=me.profile.animations;
 $('pbody').replaceChildren(el('div',{className:'cap',textContent:`${wins} wins. ${feet(me.profile.body.heightCm)}, ${T.dribbleStyle[an.dribbleStyle].name} dribble, ${T.jumpBase[an.jumpBase].name} jumper.`}),
  el('div',{className:'looks'},...LV.map(([name,need],i)=>{const open=unlocked(id,i),on=(s.look||0)==i,shown=(user.previewLook??s.look??0)==i;
   return el('button',{type:'button',className:(shown?'on ':'')+(open?'':'locked'),onclick:()=>{user.previewLook=i;user.devLook=null;if(open){s.look=i;persist()}looksTab()}},
    el('img',{src:id+'_card.png',alt:'','data-look':i}),el('b',{textContent:window.GHH.lvName(id,i)}),
    el('i',{},...Object.values(looks(id)[i]).map(c=>{const d=el('u');d.style.background=c;return d})),
    el('span',{textContent:open?(on?'Equipped':'Tap to equip'):`🔒 Win ${need-wins} more`}))})),
  ...(unlocked(id,6)?[el('button',{type:'button',textContent:'Edit custom colors',onclick:()=>{editing=store.last=id;oldOpen('builder');$('ptitle').textContent=CHARS[id];openTab('Colors')}})]:[]))}
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();sfx.ui();openPanel('looks')}},el('b',{textContent:'Unlocks'}),el('span',{textContent:'Win games, earn new looks up to Level 6'}));
tile.style.setProperty('--hue','#e0a020');$('carousel').append(tile);
const oldEnd=endGame;endGame=(won,title)=>{const counted=won&&!game.over,id=user.model;oldEnd(won,title);if(!counted||!store[id])return;
 store[id].wins=(store[id].wins||0)+1;persist();const got=LV.find(l=>l[1]==store[id].wins);
 $('endText').textContent+=got?`. ${CHARS[id]} Level ${got[0]} unlocked!`:`. ${CHARS[id]}: ${store[id].wins} wins`};
document.head.insertAdjacentHTML('beforeend',`<style>#tabs{overflow-x:auto}.looks{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.looks button{display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px;border:2px solid #ffffff40;border-radius:8px;background:#ffffff14;color:#fff;font:700 12px system-ui}.looks button.on{border-color:#ffd23f}.looks img{width:100%;height:72px;object-fit:contain}.looks .locked img{filter:brightness(0) opacity(.6)}.looks i{display:flex;gap:3px;height:10px}.looks u{width:10px;height:10px;border-radius:50%}</style>`);
// ---------- CPU offence: shake free, and punish every jump
const oldThink=think;think=dt=>{oldThink(dt);const I=ai.in;if(game.over||game.phase!='dribble'||game.shot)return;
 if(ai.jump<1){ai.bit=(ai.bit||0)+dt;I.queue=null;I.sizeUp=false;I.dunk=false;I.shoot=ai.bit>.18;if(I.shoot)ai.fooled=true;return}
 ai.bit=0;const gx=me.x-rival.x,gz=me.z-rival.z,gap=hypot(gx,gz),d=hypot(me.x-hoop[0],me.z-hoop[2]);
 if(gap>2.1&&ai.t>1.2&&d<8){I.shoot=true;return}
 if(gap<1.7&&ai.t>(ai.sep||.5)&&game.handler.name=='cycle'&&!game.handler.queue.length){ai.sep=ai.t+.7+random()*.5;
  const combo=[['cross','snatch'],['between','behind'],['hesi','cross'],['behind','snatch'],['cross','cross']][random()*5|0];
  game.handler.queue=[combo[0]];game.sizeQueue=combo.slice(1);ai.spot=[clamp(me.x+(gx<0?-2.4:2.4),-7,7),0,clamp(me.z+.6,-4,5)]}};
// a defender who already left the floor doesn't get the jump-contest bonus unless they block again
const oldContest=contestAmount;contestAmount=()=>cpu&&ai.fooled&&game.shot&&rival.act?.type!='block'?min(oldContest(),.3):oldContest();
const oldGreen=onGreen;onGreen=()=>{oldGreen();if(me.profile.animations.celebration=='auto'&&game.celebrate){const all=Object.keys(DATA.anims.celebration).filter(c=>c!='auto'&&c!='none');game.celebrate.kind=all[random()*all.length|0]}};
})();

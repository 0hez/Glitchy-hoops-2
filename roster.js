'use strict';
// MyPLAYER roster: every character keeps its own build, moves and colours.
(()=>{
const KEY='ghh-chars',KEEP=['name','number','body','attributes','animations'];
let store={};try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
const copy=o=>JSON.parse(JSON.stringify(o)),base=copy(profile),rivalBase=copy(rival.profile);
let editing=store.last||null;
const LV=[['1',0],['2A',100],['2B',200],['3',400],['4',600],['5',900],['6',1200]],user=me.character;
for(const id in CHARS){const s=store[id]||(store[id]={});if(!s.sig){delete s.body;delete s.animations;s.sig=1}s.rep??=(s.wins||0)*100}persist(); // old wins carry over as REP
const sigBase=(id,fb)=>({...copy(fb),body:{...DATA.models[id].body},animations:{...fb.animations,...DATA.models[id].anim}});
const repOf=id=>store[id]?.rep||0;
const unlocked=(id,i)=>window.DEV?.on('unlockAll')||repOf(id)>=LV[i][1];
const lvName=(id,i)=>window.GHH.mods?.lvNames[id]?.[i]||(i==6?'Custom':'Level '+LV[i][0]);
// highest level earned with this player, and progress toward the next one
function level(id){const rep=repOf(id);let i=0;while(i<LV.length-1&&rep>=LV[i+1][1])i++;
 const next=LV[i+1],frac=next?clamp((rep-LV[i][1])/max(1,next[1]-LV[i][1]),0,1):1;
 return{i,rep,name:lvName(id,i),frac,text:next?`${rep} / ${next[1]} REP`:`${rep} REP · Max`}}
const bar=f=>{const b=el('span',{className:'rep'},el('span'));b.firstChild.style.width=f*100+'%';return b};
const badgeFor=id=>{const l=level(id);return[el('em',{textContent:l.name}),bar(l.frac),el('small',{textContent:l.text})]};
// one level grid, shared by player select and Unlocks
function levelGrid(id,shown,pickLevel,equippedLook){return el('div',{className:'levels'},...LV.map(([,need],i)=>{const open=unlocked(id,i);
 return el('button',{type:'button',className:(i==shown?'on ':'')+(open?'':'locked'),onclick:e=>{e.stopPropagation();pickLevel(i,open)}},
  el('img',{src:id+'_card.png',alt:'','data-look':i}),el('b',{textContent:lvName(id,i)}),bar(open?1:repOf(id)/need),
  el('small',{textContent:open?(i==equippedLook?'Equipped':'Unlocked'):`🔒 ${repOf(id)}/${need}`}))}))}
function looks(id){const[a,b,c]=DATA.models[id].colors;return[{},{shirt:a},{shirt:a,pants:b},{shirt:b,pants:b,shoes:c},{shirt:c,pants:'#15151a',shoes:a,hair:a},{skin:'#5c3a28',hair:'#0c0a09',shirt:'#111116',pants:a,shoes:'#f4f4f4'},store[id].tint||{}].map((l,i)=>window.GHH.mods?.looks[id]?.[i]||l)}
window.GHH={store,persist,LV,looks,unlocked,lvName,level,bar,levelGrid};
function apply(actor,id,fallback){const s=store[id]||{},p=sanitize({...sigBase(id,fallback),...copy(s)});
 for(const k of KEEP)actor.profile[k]=p[k];actor.character.build(actor.profile);actor.character.loaded=id}
window.usePlayer=id=>{apply(me,id,base);me.character.model=id;loadModel(id)};
window.keepPlayer=()=>{const id=me.character.loaded,s=store[id]||(store[id]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()};
const oldSave=saveProfile;saveProfile=()=>{if(editing&&game.mode=='menu'&&ui.screen=='builder'){const s=store[editing]||(store[editing]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()}oldSave()};
const oldDraw=c=>{const d=c.draw;c.draw=(...a)=>{const i=c.previewLook??c.devLook??(c===user?store[c.model]?.look||0:c.pickLook||0);tintFor=store[c.model]?looks(c.model)[i]:{};d(...a)}};oldDraw(me.character);oldDraw(rival.character);
// the chosen players bring their own saved setup into the game
document.addEventListener('click',e=>{if(e.target.closest('#sel [data-a="go"]')){const r=rival;apply(me,me.character.model,base);apply(r,r.character.model,rivalBase)}},false);
const box=el('div',{id:'roster',hidden:true});document.body.append(box);
function choose(){box.replaceChildren(el('h2',{textContent:'Select a player to edit'}),el('div',{className:'people'},...Object.keys(CHARS).map(id=>el('button',{type:'button',onclick:()=>edit(id)},el('img',{src:id+'_card.png',alt:''}),el('strong',{textContent:CHARS[id]}),...badgeFor(id)))),el('button',{type:'button',textContent:'Back',onclick:()=>{box.hidden=true}}));box.hidden=false}
const oldOpen=openPanel;
function edit(id){box.hidden=true;setPick(id);editing=store.last=id;persist();apply(me,id,base);me.character.model=id;loadModel(id);oldOpen('builder');$('ptitle').textContent=CHARS[id]}
openPanel=n=>{if(n=='builder')return choose();const id=pick.p1;oldOpen(n);
 if(n=='looks'){openTab(CHARS[id]);$('tabs').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'})}};
delete PANELS.builder.tabs.Face;PANELS.builder.tabs.Colors=['hero','idle'];
const PARTS=[['skin','Skin','#8a5433'],['shirt','Shirt / top','#c4122f'],['pants','Pants','#1c2a4a'],['shoes','Shoes','#f4f4f4'],['hair','Hair','#17110e']];
const oldTab=renderTab;renderTab=()=>{if(ui.screen=='looks')return looksTab();if(ui.tab!='Colors')return oldTab();
 if(!unlocked(editing,6))return $('pbody').replaceChildren(el('div',{className:'cap',textContent:`Custom colors are Level 6. Earn ${LV[6][1]-repOf(editing)} more REP with ${CHARS[editing]} to unlock.`}));
 store[editing].look=6;
 const s=store[editing]||(store[editing]={}),t=s.tint||(s.tint={});
 $('pbody').replaceChildren(...PARTS.map(([k,label,d])=>el('div',{className:'row'},el('label',{textContent:label}),el('input',{type:'color',value:t[k]||d,'aria-label':label,oninput:e=>{t[k]=e.target.value;persist()}}),el('button',{type:'button',textContent:'Original',onclick:()=>{delete t[k];persist();renderTab()}}))))};
PANELS.looks={title:'Unlocks',tabs:Object.fromEntries(Object.values(CHARS).map(n=>[n,['hero','dribble']]))};
function looksTab(){const id=Object.keys(CHARS).find(i=>CHARS[i]==ui.tab),s=store[id];setPick(id);
 if(user.model!=id){apply(me,id,base);user.model=id;loadModel(id)}header();
 const T=DATA.anims,an=me.profile.animations,l=level(id);
 $('pbody').replaceChildren(el('div',{className:'repcard'},el('b',{textContent:`${CHARS[id]} · ${l.name}`}),bar(l.frac),el('small',{textContent:l.text})),
  levelGrid(id,user.previewLook??s.look??0,(i,open)=>{user.previewLook=i;user.devLook=null;if(open){s.look=i;persist()}looksTab()},s.look||0),
  el('div',{className:'cap',textContent:`${feet(me.profile.body.heightCm)}, ${T.dribbleStyle[an.dribbleStyle].name} dribble, ${T.jumpBase[an.jumpBase].name} jumper.`}),
  ...(unlocked(id,6)?[el('button',{type:'button',textContent:'Edit custom colors',onclick:()=>{editing=store.last=id;oldOpen('builder');$('ptitle').textContent=CHARS[id];openTab('Colors')}})]:[]))}
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();sfx.ui();openPanel('looks')}},el('b',{textContent:'Unlocks'}),el('span',{textContent:'Earn REP, unlock new looks'}));
tile.style.setProperty('--hue','#e0a020');$('carousel').append(tile);
// REP: 70 for a win, 2 per point you score, 3 per green. Quitting and practice earn nothing.
let greens=0;const oldBegin=startMode;startMode=m=>{greens=0;oldBegin(m)};
const oldEnd=endGame;endGame=(won,title)=>{const counted=!game.over,id=user.model;oldEnd(won,title);if(!counted||!store[id])return;
 const before=level(id).i,gain=(won?70:0)+game.score*2+min(greens,10)*3;store[id].rep=repOf(id)+gain;persist();const l=level(id);
 $('endText').append(el('div',{className:'repcard'},el('b',{textContent:`+${gain} REP`}),el('span',{textContent:l.i>before?`${CHARS[id]} ${l.name} unlocked!`:`${CHARS[id]} · ${l.name}`}),bar(l.frac),el('small',{textContent:l.text})))};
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
const oldGreen=onGreen;onGreen=()=>{if(!cpu)greens++;oldGreen();if(me.profile.animations.celebration=='auto'&&game.celebrate){const all=Object.keys(DATA.anims.celebration).filter(c=>c!='auto'&&c!='none');game.celebrate.kind=all[random()*all.length|0]}};
})();

'use strict';
// MyPLAYER roster: every character keeps its own build, moves and colours.
(()=>{
const KEY='ghh-chars',KEEP=['name','number','body','attributes','animations'];
let store={};try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
const copy=o=>JSON.parse(JSON.stringify(o)),base=copy(profile),rivalBase=copy(rival.profile);
let editing=store.last||null;
const LV=[['1',0],['2',100],['3',200],['4',400],['5',600],['6',900],['7',1200]],user=me.character;
for(const id in CHARS){const s=store[id]||(store[id]={});if(!s.sig){delete s.body;delete s.animations;s.sig=1}s.rep??=(s.wins||0)*100}// old wins carry over as REP
for(const id in CHARS){const s=store[id];if(!s.tints)s.tints=s.tint?{6:s.tint}:{}}persist();
const sigBase=(id,fb)=>({...copy(fb),body:{...DATA.models[id].body},animations:{...fb.animations,...DATA.models[id].anim}});
const repOf=id=>store[id]?.rep||0;
// A level needs the REP to unlock it AND a one-time VC purchase, per player
const PRICE=[0,500,1000,2000,3500,5500,8000];
const earned=(id,i)=>true;
// whole models unlock by total REP; their versions only cost VC
const ORDER=['custom','ch16','ch02','ch01','ch17','parasite','ch23','ch32'],NEED=[0,100,300,700,1500,3000,5000,8000],need=id=>NEED[ORDER.indexOf(id)]||0;
window.lvOf=id=>ORDER.indexOf(id)+1;window.myLevel=()=>{const t=Object.keys(CHARS).reduce((a,k)=>a+repOf(k),0);return NEED.filter(n=>t>=n).length};
window.locked=id=>{if(window.DEV?.on('unlockAll')||Object.keys(CHARS).reduce((t,k)=>t+repOf(k),0)>=need(id))return false;flash('Level '+(ORDER.indexOf(id)+1)+': needs '+need(id)+' REP');return true};
const unlocked=(id,i)=>i==0||id!='custom'&&window.DEV?.on('unlockAll')||id!='custom'&&earned(id,i)&&!!store[id].bought?.[i];
function buy(id,i){if(profile.vc<PRICE[i]){flash('Not enough VC');return false}
 profile.vc-=PRICE[i];(store[id].bought||={})[i]=1;persist();saveProfile();header();sfx.ui();return true}
for(const id in CHARS)if(store[id].look&&!unlocked(id,store[id].look))store[id].look=0;
const lvName=(id,i)=>window.GHH.mods?.lvNames[id]?.[i]||'Level '+LV[i][0];
// highest level earned with this player, and progress toward the next one
function level(id){const rep=repOf(id);let i=0;while(i<LV.length-1&&rep>=LV[i+1][1])i++;
 const next=LV[i+1],frac=next?clamp((rep-LV[i][1])/max(1,next[1]-LV[i][1]),0,1):1;
 return{i,rep,name:lvName(id,i),frac,text:next?`${rep} / ${next[1]} REP`:`${rep} REP · Max`}}
const bar=f=>{const b=el('span',{className:'rep'},el('span'));b.firstChild.style.width=f*100+'%';return b};
const badgeFor=id=>{if(id=='custom')return[el('em',{textContent:'Fully custom'})];const l=level(id);return[el('em',{textContent:l.name}),bar(l.frac),el('small',{textContent:l.text})]};
// one level grid, shared by player select and Unlocks
function levelGrid(id,shown,pickLevel,equippedLook){if(id=='custom')return el('div',{className:'cap',textContent:'Your own player: no levels. Change anything in MyPLAYER.'});return el('div',{className:'levels'},...LV.map(([,need],i)=>{const open=unlocked(id,i);
 return el('button',{type:'button',className:(i==shown?'on ':'')+(open?'':'locked'),onclick:e=>{e.stopPropagation();window.GHH.picked={id,i}; // the dev tool opens on this version
  // first tap previews, second tap buys
  pickLevel(i,open||i==shown&&earned(id,i)&&buy(id,i))}},
  el('img',{src:id+'_card.png',alt:'','data-look':i}),el('b',{textContent:lvName(id,i)}),bar(open?1:repOf(id)/need),
  el('small',{textContent:open?(i==equippedLook?'Equipped':'Owned'):earned(id,i)?`${i==shown?'Buy':''} ${PRICE[i]} VC`:`🔒 ${need} REP · ${PRICE[i]} VC`}))}))}
function looks(id){const[a,b,c]=DATA.models[id].colors;return[{},{shirt:a},{shirt:a,pants:b},{shirt:b,pants:b,shoes:c},{shirt:c,pants:'#15151a',shoes:a,hair:a},{skin:'#5c3a28',hair:'#0c0a09',shirt:'#111116',pants:a,shoes:'#f4f4f4'},{}].map((l,i)=>({...(window.GHH.mods?.looks[id]?.[i]||l),...store[id].tints[i]}))}
window.GHH={PRICE,NEED,ORDER,store,persist,LV,looks,unlocked,lvName,level,bar,levelGrid};
function apply(actor,id,fallback){const s=store[id]||{},p=sanitize({...sigBase(id,fallback),...copy(s)});
 for(const k of KEEP)actor.profile[k]=p[k];
 // your own player wears your own face, hair and clothes, even as the CPU
 if(id=='custom'&&actor.profile!==profile)for(const k of['look','face','equipped','colors','fabrics'])actor.profile[k]=copy(profile[k]);actor.character.build(actor.profile);actor.character.loaded=id}
window.usePlayer=id=>{if(window.locked(id))return;apply(me,id,base);me.character.model=id;loadModel(id)};
window.keepPlayer=()=>{const id=me.character.loaded,s=store[id]||(store[id]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()};
const oldSave=saveProfile;saveProfile=()=>{if(editing&&game.mode=='menu'&&ui.screen=='builder'){const s=store[editing]||(store[editing]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()}oldSave()};
const oldDraw=c=>{const d=c.draw;c.draw=(...a)=>{const i=c.previewLook??c.devLook??(c===user?store[c.model]?.look||0:c.pickLook||0);tintFor=store[c.model]?looks(c.model)[i]:{};d(...a)}};oldDraw(me.character);oldDraw(rival.character);
// the chosen players bring their own saved setup into the game
document.addEventListener('click',e=>{if(e.target.closest('#sel [data-a="go"]')){const r=rival;apply(me,me.character.model,base);apply(r,r.character.model,rivalBase)}},false);
// your player goes by whatever you call them
const clean=v=>v.replace(/[^\w .'-]/g,'').slice(0,12);
window.GHH.customName=()=>{CHARS.custom=clean(store.custom.display||'').trim()||'MyPLAYER'};window.GHH.customName();
function nameRow(){return el('div',{className:'row'},el('label',{textContent:'Your name'}),el('input',{type:'text',maxLength:12,value:store.custom.display||'',placeholder:'Name your player','aria-label':'Your name',oninput:e=>{store.custom.display=clean(e.target.value);window.GHH.customName();me.profile.name=(store.custom.display.trim()||'ROOKIE').toUpperCase();me.character.paintNames();$('ptitle').textContent=CHARS.custom;saveProfile();persist()}}))}
const box=el('div',{id:'roster',hidden:true});document.body.append(box);
function choose(){box.replaceChildren(el('h2',{textContent:'Select a player to edit'}),el('div',{className:'people'},...Object.keys(CHARS).map(id=>el('button',{type:'button',onclick:()=>edit(id)},el('img',{src:id+'_card.png',alt:''}),el('strong',{textContent:CHARS[id]}),...badgeFor(id)))),el('button',{type:'button',textContent:'Back',onclick:()=>{box.hidden=true}}));box.hidden=false}
const oldOpen=openPanel;
let levelTabs=null;const animTabs=()=>({Body:['hero','idle'],Face:['face','idle'],...PANELS.locker.tabs,Attributes:levelTabs.Attributes,Animations:levelTabs.Animations});
function edit(id){if(window.locked(id))return;box.hidden=true;setPick(id);user.previewLook=null;editing=store.last=id;persist();apply(me,id,base);me.character.model=id;loadModel(id);PANELS.builder.tabs=id=='custom'?animTabs():levelTabs;oldOpen('builder');$('ptitle').textContent=CHARS[id]}
openPanel=n=>{if(n=='builder')return choose();
 // the Locker Room dresses your own player
 if(n=='locker'){editing='custom';window.usePlayer('custom')}const id=pick.p1=='custom'&&n=='looks'?'ch01':pick.p1;oldOpen(n);
 if(n=='looks'){openTab(CHARS[id]);$('tabs').querySelector('.on')?.scrollIntoView({block:'nearest',inline:'center'})}};
delete PANELS.builder.tabs.Face;PANELS.builder.tabs={Levels:['hero','idle'],Colors:['hero','idle'],...PANELS.builder.tabs};levelTabs=PANELS.builder.tabs;
const PARTS=[['skin','Skin','#8a5433'],['shirt','Shirt / top','#c4122f'],['pants','Pants','#1c2a4a'],['shoes','Shoes','#f4f4f4'],['hair','Hair','#17110e']];
const shownLook=id=>user.previewLook??store[id].look??0;
function levelsTab(){const id=editing,s=store[id],i=shownLook(id),open=unlocked(id,i);
 $('pbody').replaceChildren(el('div',{className:'repcard'},el('b',{textContent:`${CHARS[id]} · ${level(id).name}`}),bar(level(id).frac),el('small',{textContent:level(id).text})),
  levelGrid(id,i,(n,ok)=>{user.previewLook=n;user.devLook=null;if(ok){s.look=n;persist()}levelsTab()},s.look||0),
  open?el('button',{type:'button',textContent:`Customize ${lvName(id,i)} colors`,onclick:()=>openTab('Colors')})
      :el('div',{className:'cap',textContent:earned(id,i)?`Tap ${lvName(id,i)} again to buy it for ${PRICE[i]} VC.`:`🔒 ${lvName(id,i)} needs ${LV[i][1]} REP, then ${PRICE[i]} VC.`}))}
const oldTab=renderTab;renderTab=()=>{if(ui.screen=='looks')return looksTab();if(ui.screen=='builder'&&ui.tab=='Levels')return levelsTab();if(ui.tab!='Colors')return oldTab();
 const s=store[editing],i=shownLook(editing);
 if(!unlocked(editing,i))return $('pbody').replaceChildren(el('div',{className:'cap',textContent:`🔒 ${lvName(editing,i)} is locked. Get ${LV[i][1]} REP with ${CHARS[editing]}, then buy it for ${PRICE[i]} VC.`}));
 const t=s.tints[i]||(s.tints[i]={}),cur=looks(editing)[i];
 $('pbody').replaceChildren(el('div',{className:'cap',textContent:`Colors for ${lvName(editing,i)} only.`}),...PARTS.map(([k,label,d])=>el('div',{className:'row'},el('label',{textContent:label}),el('input',{type:'color',value:cur[k]||d,'aria-label':label,oninput:e=>{t[k]=e.target.value;persist()}}),el('button',{type:'button',textContent:'Original',onclick:()=>{delete t[k];persist();renderTab()}}))))};
PANELS.looks={title:'Unlocks',tabs:Object.fromEntries(Object.keys(CHARS).filter(i=>i!='custom').map(i=>[CHARS[i],['hero','dribble']]))};
function looksTab(){const id=Object.keys(CHARS).find(i=>CHARS[i]==ui.tab),s=store[id];setPick(id);
 if(user.model!=id){apply(me,id,base);user.model=id;loadModel(id)}header();
 const T=DATA.anims,an=me.profile.animations,l=level(id);
 $('pbody').replaceChildren(el('div',{className:'repcard'},el('b',{textContent:`${CHARS[id]} · ${l.name}`}),bar(l.frac),el('small',{textContent:l.text})),
  levelGrid(id,user.previewLook??s.look??0,(i,open)=>{user.previewLook=i;user.devLook=null;if(open){s.look=i;persist()}looksTab()},s.look||0),
  el('div',{className:'cap',textContent:`${feet(me.profile.body.heightCm)}, ${T.dribbleStyle[an.dribbleStyle].name} dribble, ${T.jumpBase[an.jumpBase].name} jumper.`}),
  ...(unlocked(id,shownLook(id))?[el('button',{type:'button',textContent:'Customize these colors',onclick:()=>{editing=store.last=id;persist();oldOpen('builder');$('ptitle').textContent=CHARS[id];openTab('Colors')}})]:[]))}
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();sfx.ui();openPanel('looks')}},el('b',{textContent:'Unlocks'}),el('span',{textContent:'Earn REP, unlock new looks'}));
tile.style.setProperty('--hue','#e0a020');$('carousel').append(tile);
const oldPanelTab=renderTab;renderTab=()=>{oldPanelTab();if(ui.screen=='builder'&&editing=='custom'&&ui.tab=='Body')$('pbody').prepend(nameRow());if(ui.screen=='builder')$('pbody').prepend(el('button',{type:'button',hidden:true,textContent:'',onclick:()=>play('practice')}))};
// REP: 70 for a win, 2 per point you score, 3 per green. Quitting and practice earn nothing.
let greens=0;const oldBegin=startMode;startMode=m=>{greens=0;oldBegin(m)};
const oldEnd=endGame;endGame=(won,title)=>{const counted=!game.over,id=user.model;oldEnd(won,title);if(!counted||!store[id]||id=='custom')return;
 const before=level(id).i,full=(won?70*(arcadeTarget?min(1,arcadeTarget/11):1):0)+game.score*2+min(greens,10)*3,gain=Math.round(full*(arcadeTarget?.4:1)); // arcade pays 40% REP
 store[id].rep=repOf(id)+gain;persist();const l=level(id);
 $('endText').append(el('div',{className:'repcard'},el('b',{textContent:`+${gain} REP`}),el('span',{textContent:l.i>before?`${CHARS[id]} ${l.name} is ready to buy!`:`${CHARS[id]} · ${l.name}`}),bar(l.frac),el('small',{textContent:l.text})))};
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

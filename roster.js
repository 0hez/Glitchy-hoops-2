'use strict';
// MyPLAYER roster: every character keeps its own build, moves and colours.
(()=>{
const KEY='ghh-chars',KEEP=['name','number','body','attributes','animations'];
let store={};try{store=JSON.parse(localStorage.getItem(KEY))||{}}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(store))}catch{}};
const copy=o=>JSON.parse(JSON.stringify(o)),base=copy(profile),rivalBase=copy(rival.profile);
let editing=store.last||null;
function apply(actor,id,fallback){const s=store[id]||{},p=sanitize({...copy(fallback),...copy(s)});
 for(const k of KEEP)actor.profile[k]=p[k];actor.character.build(actor.profile)}
const oldSave=saveProfile;saveProfile=()=>{if(editing&&game.mode=='menu'&&ui.screen=='builder'){const s=store[editing]||(store[editing]={});for(const k of KEEP)s[k]=copy(profile[k]);persist()}oldSave()};
const oldDraw=c=>{const d=c.draw;c.draw=(...a)=>{tintFor=store[c.model]?.tint||{};d(...a)}};oldDraw(me.character);oldDraw(rival.character);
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
const oldTab=renderTab;renderTab=()=>{if(ui.tab!='Colors')return oldTab();
 const s=store[editing]||(store[editing]={}),t=s.tint||(s.tint={});
 $('pbody').replaceChildren(...PARTS.map(([k,label,d])=>el('div',{className:'row'},el('label',{textContent:label}),el('input',{type:'color',value:t[k]||d,'aria-label':label,oninput:e=>{t[k]=e.target.value;persist()}}),el('button',{type:'button',textContent:'Original',onclick:()=>{delete t[k];persist();renderTab()}}))))};
})();

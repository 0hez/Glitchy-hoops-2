'use strict';
// MyCAREER: pick your player, then beat every model in level order, 1v1 to 21. Wins pay REP and unlock that CPU.
(()=>{
const TARGET=21,KEY='ghh-career';let save={n:0,beat:[]},chosen='custom',opp=null,stage=0;
try{save={...save,...JSON.parse(localStorage.getItem(KEY))}}catch{}
const ladder=()=>window.GHH.ORDER.filter(i=>i!='custom'&&CHARS[i]);
window.career=false;window.cpuSkill=null;window.beaten=id=>save.beat.includes(id);
const lockedByRep=window.locked;window.locked=id=>id!='custom'&&!window.beaten(id)&&!window.DEV?.on('unlockAll')&&(flash('Beat them in MyCAREER to unlock'),true);
const wins=id=>save.beat.includes(id)?3:(save.w||={})[id]||0;
const css=document.createElement('style');css.textContent=`#ladder{position:fixed;inset:0;z-index:85;overflow:auto;background:#07080cf5;color:#fff;font-family:'Big Shoulders Display',system-ui;text-transform:uppercase;padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 24px;display:flex;flex-direction:column;gap:8px}
#ladder button{display:flex;align-items:center;gap:12px;border:2px solid #fff3;border-radius:8px;background:#141826;color:#fff;font:900 18px 'Big Shoulders Display',system-ui;padding:8px 12px;text-transform:uppercase}#ladder button:disabled{opacity:.4}#ladder img{width:46px;height:56px;object-fit:contain}#ladder h1{margin:0;font-size:28px}`;document.head.append(css);
const close=()=>$('ladder')?.remove();
function show(){close();document.body.append(el('div',{id:'ladder'},el('button',{type:'button',textContent:'Back',onclick:close}),el('h1',{textContent:`MyCAREER · ${CHARS[chosen]}`}),
 ...ladder().map((id,i)=>el('button',{type:'button',disabled:i>save.n,onclick:()=>{opp=id;stage=i;close();tip()}},el('img',{src:id+'_card.png',alt:''}),
  `${i+1}. ${CHARS[id]} · ${i<save.n?'Beaten · unlocked':i==save.n?`Play · ${wins(id)}/3 wins`:'Locked'}`))))}
const select=()=>window.openPlayerSelect(id=>{chosen=id;show()},()=>{});
function tip(){play('park',TARGET);window.career=true;window.cpuSkill=(stage*3+Math.min(2,wins(opp)))/Math.max(1,ladder().length*3-1);
 // fill in the game's own select screen with your pick and the next opponent
 const sel=$('sel'),press=q=>sel.querySelector(q)?.click();press('[data-s=p1]');press(`[data-c="${chosen}"]`);press('[data-s=com]');press(`[data-c="${opp}"]`);press('[data-a=go]');
 flash(`Game ${stage+1}: first to ${TARGET}`,'#ffd23f')}
const off=()=>{window.career=false;window.cpuSkill=null;$('again').textContent='Play again'};
const menu=enterMenu;enterMenu=()=>{off();close();menu()};
const begin=startMode;startMode=m=>{off();begin(m)};
// harder each stage: the CPU times more shots green and contests yours better
const brain=think;think=dt=>{brain(dt);const s=game.shot;if(window.career&&s&&!s.judged){s.judged=true;ai.rel=random()<.15+.6*window.cpuSkill?METER_T:METER_T*(random()<.5?.6:1.4)}};
const contest=contestAmount;contestAmount=()=>window.career&&!cpu?min(1,contest()*(.6+.6*window.cpuSkill)):contest();
const end=endGame;endGame=(won,title)=>{const counted=window.career&&!game.over;end(won,title);if(!counted)return;
 if(won){const bonus=40+25*stage,store=window.GHH.store,who=store[me.character.model]||store.custom;who.rep=(who.rep||0)+bonus;window.GHH.persist();
  const w=Math.min(3,wins(opp)+1);(save.w||={})[opp]=w;const fresh=w==3&&!window.beaten(opp);if(fresh){save.beat.push(opp);save.n=max(save.n,stage+1)}try{localStorage.setItem(KEY,JSON.stringify(save))}catch{}
  $('endText').append(el('div',{textContent:`Career bonus +${bonus} REP${fresh?` · ${CHARS[opp]} unlocked`:''} · Banner level ${window.myLevel()}`}))}
 $('again').textContent=won?(window.beaten(opp)?'Next opponent':`Next game (${wins(opp)}/3)`):'Try again'};
const again=$('again').onclick;$('again').onclick=e=>{if(!window.career)return again.call($('again'),e);$('end').hidden=true;$('again').textContent=='Next opponent'?show():tip()};
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();sfx.ui();select()}},el('b',{textContent:'MyCAREER'}),el('span',{textContent:'Beat every player in order. Earn REP.'}));
tile.style.setProperty('--hue','#ff7a2f');
$('carousel').insertBefore(tile,[...$('carousel').children].find(t=>t.querySelector('b').textContent=='MyPLAYER'));
})();

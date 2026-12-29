'use strict';
// MyCAREER: pick your player, pick a court by its picture, then 1v1 against the CPU to 30. The only mode that earns REP.
(()=>{
const TARGET=30;let chosen='custom',court='city';
window.career=false;
const css=document.createElement('style');css.textContent=`#courts{position:fixed;inset:0;z-index:80;overflow:auto;color:#fff;font-family:'Big Shoulders Display',system-ui;background:linear-gradient(180deg,#14161e,#07080c);padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 24px;animation:rise .4s ease-out}
#courts h1{margin:4px 0;font:italic 900 30px 'Big Shoulders Display',system-ui;text-transform:uppercase}#courts p{margin:0 0 12px;font:600 13px system-ui;color:#aab}
#courts .back{border:0;border-radius:4px;background:#e0243a;color:#fff;font:800 14px system-ui;padding:9px 16px}
#courts .list{display:grid;gap:12px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}
#courts .court{padding:0;border:2px solid #fff3;background:#000;color:#fff;text-align:left}#courts .court:active{border-color:#35f2c8}
#courts img{display:block;width:100%;height:23vh;object-fit:cover}#courts b{display:block;padding:8px 10px;font:900 20px 'Big Shoulders Display',system-ui;text-transform:uppercase}`;
document.head.append(css);
const close=()=>$('courts')?.remove();
function courts(){close();
 const card=([id,c])=>el('button',{type:'button',className:'court',onclick:()=>{court=id;close();tip()}},el('img',{src:`court_${id}.jpg`,alt:''}),el('b',{textContent:c.name}));
 document.body.append(el('div',{id:'courts'},el('button',{type:'button',className:'back',textContent:'Back',onclick:()=>{close();select()}}),
  el('h1',{textContent:'Choose your court'}),el('p',{textContent:`1v1 vs CPU · first to ${TARGET}`}),el('div',{className:'list'},...Object.entries(DATA.courts).map(card))))}
function select(){window.openPlayerSelect(id=>{chosen=id;courts()},()=>{})}
function tip(){
 profile.court=court;setCourt(court);saveProfile();
 play('park',TARGET);window.career=true;flash(`MyCAREER: first to ${TARGET}`);
 // the game's own select screen is still there underneath: fill it in with your pick and start
 const sel=$('sel'),press=q=>sel.querySelector(q)?.click();press('[data-s=p1]');press(`[data-c="${chosen}"]`);press('[data-a=go]')}
const menu=enterMenu;enterMenu=()=>{window.career=false;close();menu()};
const begin=startMode;startMode=m=>{if(m!='park')window.career=false;begin(m)};
const step=update;update=dt=>{step(dt);if(window.career&&game.mode=='park')window.careerRep.points()};
// "Play again" repeats the same matchup on the same court
const again=$('again').onclick;$('again').onclick=e=>{if(!window.career)return again.call($('again'),e);$('end').hidden=true;tip()};
const tile=el('button',{className:'tile',type:'button',onclick:()=>{unlockAudio();sfx.ui();select()}},el('b',{textContent:'MyCAREER'}),el('span',{textContent:'1v1 vs CPU to 30. Earn REP.'}));
tile.style.setProperty('--hue','#ff7a2f');
$('carousel').insertBefore(tile,[...$('carousel').children].find(t=>t.querySelector('b').textContent=='MyPLAYER'));
})();

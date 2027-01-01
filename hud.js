'use strict';
// Pause, REP and Hide buttons for My Court and My Park, plus the REP Rewards screen.
(()=>{
const css=document.createElement('style');css.textContent=`.gbtn{display:none!important}
#ghbar{position:fixed;z-index:48;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 64px);display:flex;gap:6px}#ghbar[hidden],#rep[hidden]{display:none}
#ghbar button{white-space:nowrap;border:2px solid #fff8;border-radius:12px;background:#000c;color:#fff;font:800 13px system-ui;padding:9px 12px;touch-action:manipulation}
body.nohud button:not(#eye),body.nohud #dpad,body.nohud #run,body.nohud #walkcam,body.nohud #top,body.nohud #score,body.nohud #info,body.nohud #stam,body.nohud #hint,body.nohud #sb,body.nohud #dinfo,body.nohud #rides,body.nohud #defs,body.nohud #stdock,body.nohud #pin,body.nohud .tag,body.nohud .ntag,body.nohud .gn,body.nohud #pname{visibility:hidden!important}
html body.nohud #pad button[data-a=shoot],html body.nohud #pad button[data-a=dunk]{visibility:visible!important}
body.nohud #eye{opacity:.55}
#rep{position:fixed;inset:0;z-index:57;overflow:auto;color:#fff;font:700 13px system-ui;background:#151922;padding:calc(env(safe-area-inset-top,0px) + 10px) 10px calc(env(safe-area-inset-bottom,0px) + 16px)}
#rep header{display:flex;justify-content:space-between;align-items:center;font-size:20px}#rep header button{border:0;border-radius:6px;background:#e0243a;color:#fff;font:800 13px system-ui;padding:9px 16px}
#rep h3{margin:14px 0 8px;font-size:15px;text-align:center;background:#07090d;padding:8px}
.tiers{display:grid;grid-template-columns:repeat(8,1fr);gap:3px;margin-top:10px;text-align:center;font-size:8px}
.tiers svg{width:100%;height:auto}.tiers i{display:block;margin:4px auto 0;width:26px;height:26px;line-height:26px;font:900 11px system-ui;border-radius:6px;border:2px solid var(--c);background:#000}.tiers .got i{background:var(--c)}.tiers .got{border-bottom:3px solid #3ee06a;padding-bottom:4px}
.prog{position:relative;margin-top:8px;background:#0a1458;height:26px;line-height:26px;text-align:center}.prog b{position:absolute;inset:0 auto 0 0;background:#1226d8}.prog span{position:relative}
.rgrid{display:grid;gap:10px}@media(orientation:landscape){.rgrid{grid-template-columns:3fr 2fr}}
.peds{display:flex;justify-content:flex-start!important;gap:8px;overflow-x:auto;justify-content:safe center}.ped{flex:0 0 88px;text-align:center;font-size:11px}.ped em{display:block;font-style:normal;font-size:40px;height:52px}.ped u{display:block;text-decoration:none;border-radius:50%/35%;background:linear-gradient(#eee,#555 30%,#08090c);padding:14px 2px;margin-top:4px}
.row{display:flex;gap:10px;background:#07090d;margin:3px 0;padding:8px}.row span{flex:1}.row.me{background:#fff;color:#111}
.bans{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.bans p{margin:2px 0 0;text-align:center;font-size:12px;color:#aab}`;document.head.append(css);
const T=[['Rookie','#b8c4d8'],['Pro','#35c45a'],['Star','#3b8cff'],['All-Star','#19c7b4'],['Elite','#a44dff'],['Superstar','#f0303f'],['Master','#ff8f3d'],['Legend','#f6c030']];
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'],NEED=[0,100,300,700,1500,3000,5000,8000],ORDER=[];
const total=()=>Object.keys(CHARS).reduce((t,k)=>t+(window.GHH.store[k]?.rep||0),0);
const rep=el('div',{id:'rep',hidden:true});document.body.append(rep);
function openRep(){
 const r=total(),lv=window.myLevel(),i=lv-1,pct=lv>7?100:(r-NEED[i])/(NEED[lv]-NEED[i])*100,name=me.profile.name||'Player';
 const h=(tag,cls,...k)=>el(tag,{className:cls},...k),title=t=>el('h3',{textContent:t});
 const tiers=h('div','tiers',...T.map(([n,c],j)=>{const d=h('div',j<lv?'got':'');d.innerHTML=window.banSVG(ROMAN[j],j+1,'tr'+j);d.append(n);d.onclick=()=>info.textContent=`${n}: ${window.REWARDS[j]} (${NEED[j]} REP)`;d.style.setProperty('--c',c);return d}));
 const info=h('p','',  'Tap a level to see its reward.');
 const bar=h('div','prog',el('b'),el('span',{textContent:`${T[i][0]} ${ROMAN[i]}  (${pct.toFixed(1)}%)  ${r.toLocaleString()} REP`}));bar.firstChild.style.width=pct+'%';
 const peds=h('div','peds',...window.REWARDS.slice(1).map((t,j)=>h('div','ped',el('em',{textContent:j+2<=lv?'🏆':'🔒'}),t,el('u',{textContent:j+2<=lv?'Earned':NEED[j+1]+' REP'}))));
 const players=[{name,lv:window.myBan(),me:1},...(window.ghPlayers?.()||[])].sort((a,b)=>b.lv-a.lv).slice(0,10);
 const top=h('div','',title('Top REP Players (online now)'),...players.map((p,j)=>h('div','row'+(p.me?' me':''),String(j+1),el('span',{textContent:p.name}),T[(p.lv||1)-1][0]+' '+ROMAN[(p.lv||1)-1])));
 const bans=h('div','bans',...T.map(([n],j)=>{const b=h('div','');b.innerHTML=window.banSVG(name,j+1,'rp'+j);b.append(el('p',{textContent:`${n} ${ROMAN[j]}: ${NEED[j].toLocaleString()} REP ${j<lv?'✅':'🔒'}`}));return b}));
 rep.replaceChildren(el('header',{},'REP Rewards',el('button',{type:'button',textContent:'Back',onclick:()=>rep.hidden=true})),tiers,info,bar,
  h('div','rgrid',h('div','',title('Earnable Rewards'),peds,el('p',{textContent:'Move up in REP to earn rewards.'})),top),title('All banners'),bans);
 rep.hidden=false;rep.scrollTop=0}
// main menu tab (added before tabs.js builds the menu)
$('carousel').append(el('button',{className:'tile',type:'button',onclick:openRep},el('b',{textContent:'REP Rewards'}),el('span',{textContent:'Every banner from Rookie to Legend.'})));
addEventListener('keydown',e=>{if(!rep.hidden){if(e.key=='Escape')rep.hidden=true;if(e.key=='Enter'){e.preventDefault();e.stopImmediatePropagation()}}},true);
// in-game bar
let hidden=false;
const b=(text,fn,id)=>el('button',{type:'button',textContent:text,onclick:fn,id:id||''});
const pause=b('❚❚ Pause',()=>{const old=[...document.querySelectorAll('.gbtn')].find(x=>x.textContent=='II Pause');old?old.click():window.openSettings()});
const eye=b('Hide buttons',()=>{hidden=!hidden;eye.textContent=hidden?'Show buttons':'Hide buttons'},'eye');
const hud=el('div',{id:'ghbar',hidden:true},pause,b('🏆 REP',openRep),eye);document.body.append(hud);
(function tick(){const c=document.body.classList,here=game.mode!='menu'&&(c.contains('mycourt')||c.contains('inpark')||game.mode=='mypark');
 hud.hidden=!here;c.toggle('nohud',here&&hidden&&$('end').hidden&&rep.hidden&&!document.querySelector('.k2'));requestAnimationFrame(tick)})();
})();

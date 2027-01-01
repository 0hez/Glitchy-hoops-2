'use strict';
// Pause, REP and Hide buttons for My Court and My Park, plus the REP Rewards screen.
(()=>{
const css=document.createElement('style');css.textContent=`.gbtn{display:none!important}
#ghbar{position:fixed;z-index:48;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top,0px) + 64px);display:flex;gap:6px}#ghbar[hidden],#rep[hidden]{display:none}
#ghbar button{white-space:nowrap;border:2px solid #fff8;border-radius:12px;background:#000c;color:#fff;font:800 13px system-ui;padding:9px 12px;touch-action:manipulation}
body.nohud button:not(#eye),body.nohud #pad,body.nohud #dpad,body.nohud #run,body.nohud #walkcam{visibility:hidden!important}
#rep{position:fixed;inset:0;z-index:2147483001;overflow:auto;color:#fff;font:700 13px system-ui;background:#151922;padding:calc(env(safe-area-inset-top,0px) + 10px) 10px calc(env(safe-area-inset-bottom,0px) + 16px);-webkit-overflow-scrolling:touch}
#rep header{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:20px;position:sticky;top:0;z-index:2;background:#151922;padding:4px 0 8px}
#rep header button{border:0;border-radius:8px;background:#e0243a;color:#fff;font:800 15px system-ui;padding:12px 18px;min-width:76px;min-height:44px;touch-action:manipulation}
#rep h3{margin:14px 0 8px;font-size:15px;text-align:center;background:#07090d;padding:8px}
.tiers{display:flex;gap:8px;margin-top:10px;overflow-x:auto;overflow-y:hidden;padding:4px 2px 10px;scroll-snap-type:x proximity;-webkit-overflow-scrolling:touch;touch-action:pan-x}
.tiers button{flex:0 0 148px;scroll-snap-align:start;padding:0;border:2px solid transparent;border-radius:10px;background:transparent;color:#fff}
.tiers button svg{width:100%;height:auto;display:block;pointer-events:none}
.tiers button.on{border-color:#fff;box-shadow:0 0 0 2px #3ee06a}
.tiers button.got{box-shadow:inset 0 -3px 0 #3ee06a}
#reppanel{margin:8px 0 4px;padding:12px;border-radius:12px;background:#07090d;border:1px solid #fff2}
#reppanel[hidden]{display:none}
#reppanel b{display:block;font-size:16px;margin-bottom:6px}
#reppanel p{margin:4px 0;font-weight:600}
.prog{position:relative;margin-top:8px;background:#0a1458;height:26px;line-height:26px;text-align:center}.prog b{position:absolute;inset:0 auto 0 0;background:#1226d8}.prog span{position:relative}
.row{display:flex;gap:10px;background:#07090d;margin:3px 0;padding:8px}.row span{flex:1}.row.me{background:#fff;color:#111}
.bans{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}.bans p{margin:2px 0 0;text-align:center;font-size:12px;color:#aab}`;document.head.append(css);
const T=[['Rookie','#b8c4d8'],['Pro','#35c45a'],['Star','#3b8cff'],['All-Star','#19c7b4'],['Elite','#a44dff'],['Superstar','#f0303f'],['Master','#ff8f3d'],['Legend','#f6c030']];
const ROMAN=['I','II','III','IV','V','VI','VII','VIII'],NEED=[0,100,300,700,1500,3000,5000,8000];
const total=()=>Object.keys(CHARS).reduce((t,k)=>t+(window.GHH.store[k]?.rep||0),0);
const rewards=()=>window.REWARDS||['Starting level','250 VC + Blue backpack','500 VC','1,000 VC + Backflip','2,000 VC + Gold backpack','4,000 VC + Scooter','8,000 VC + Gold scooter','16,000 VC + Jetpack'];
const rep=el('div',{id:'rep',hidden:true});document.body.append(rep);
let openedFrom='menu';
function closeRep(e){
 e?.preventDefault?.();e?.stopPropagation?.();
 rep.hidden=true;rep.replaceChildren();
 document.body.classList.remove('reopen');
 if(openedFrom=='menu'&&game.mode=='menu'&&ui.screen!='home'&&$('panel').hidden)show('home');
}
function rewardBits(text){
 const raw=String(text||'');
 const vc=(raw.match(/[\d,]+ VC/)||[])[0]||'';
 const item=raw.replace(vc,'').replace(/^\s*\+\s*/,'').replace(/\s*\+\s*$/,'').trim();
 return{vc:vc||'None',item:item&&item!=vc?item:raw=='Starting level'?'Starting rank':'None',raw};
}
function openRep(){
 openedFrom=game.mode=='menu'?'menu':'game';
 const r=total(),lv=window.myLevel(),i=Math.max(0,lv-1),pct=lv>7?100:(r-NEED[i])/(NEED[lv]-NEED[i])*100,name=me.profile.name||'Player';
 const h=(tag,cls,...k)=>el(tag,{className:cls},...k),title=t=>el('h3',{textContent:t});
 const panel=el('div',{id:'reppanel',hidden:true});
 let picked=-1;
 const showReward=j=>{
  if(picked===j){picked=-1;panel.hidden=true;panel.replaceChildren();for(const b of tiers.querySelectorAll('button'))b.classList.remove('on');return}
  picked=j;panel.hidden=false;
  const earned=j<lv,bits=rewardBits(rewards()[j]);
  panel.replaceChildren(
   el('b',{textContent:`${T[j][0]} ${ROMAN[j]} rewards`}),
   el('p',{textContent:`REP required: ${NEED[j].toLocaleString()}`}),
   el('p',{textContent:`Reward: ${bits.raw}`}),
   el('p',{textContent:`VC: ${bits.vc}`}),
   el('p',{textContent:`Items: ${bits.item}`}),
   el('p',{textContent:earned?'Status: Earned':'Status: Locked'}));
  [...tiers.querySelectorAll('button')].forEach((b,n)=>b.classList.toggle('on',n===j));
  panel.scrollIntoView({block:'nearest'});
 };
 const tiers=h('div','tiers',...T.map(([n],j)=>{
  const btn=el('button',{type:'button',className:j<lv?'got':'','aria-label':`${n} rewards`});
  btn.innerHTML=window.banSVG(name,j+1,'tr'+j);
  btn.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();showReward(j)});
  return btn}));
 const bar=h('div','prog',el('b'),el('span',{textContent:`${T[i][0]} ${ROMAN[i]}  (${pct.toFixed(1)}%)  ${r.toLocaleString()} REP`}));bar.firstChild.style.width=pct+'%';
 const players=[{name,lv:window.myBan(),me:1},...(window.ghPlayers?.()||[])].sort((a,b)=>b.lv-a.lv).slice(0,10);
 const top=h('div','',title('Top REP Players (online now)'),...players.map((p,j)=>h('div','row'+(p.me?' me':''),String(j+1),el('span',{textContent:p.name}),T[(p.lv||1)-1][0]+' '+ROMAN[(p.lv||1)-1])));
 const bans=h('div','bans',...T.map(([n],j)=>{const b=h('div','');b.innerHTML=window.banSVG(name,j+1,'rp'+j);b.append(el('p',{textContent:`${n} ${ROMAN[j]}: ${NEED[j].toLocaleString()} REP ${j<lv?'✅':'🔒'}`}));return b}));
 const back=el('button',{type:'button',textContent:'Back'});
 const go=e=>closeRep(e);
 back.addEventListener('click',go);
 back.addEventListener('pointerup',e=>{if(e.pointerType=='touch'||e.pointerType=='pen')go(e)});
 rep.replaceChildren(el('header',{},'REP Rewards',back),tiers,panel,bar,top,title('All banners'),bans);
 rep.hidden=false;rep.scrollTop=0}
$('carousel').append(el('button',{className:'tile',type:'button',onclick:openRep},el('b',{textContent:'REP Rewards'}),el('span',{textContent:'Every banner from Rookie to Legend.'})));
addEventListener('keydown',e=>{if(!rep.hidden){if(e.key=='Escape')closeRep(e);if(e.key=='Enter'){e.preventDefault();e.stopImmediatePropagation()}}},true);
let hidden=false;
const b=(text,fn,id)=>el('button',{type:'button',textContent:text,onclick:fn,id:id||''});
const pause=b('❚❚ Pause',()=>{const old=[...document.querySelectorAll('.gbtn')].find(x=>x.textContent=='II Pause');old?old.click():window.openSettings()});
const eye=b('Hide buttons',()=>{hidden=!hidden;eye.textContent=hidden?'Show buttons':'Hide buttons'},'eye');
const hud=el('div',{id:'ghbar',hidden:true},pause,b('🏆 REP',openRep),eye);document.body.append(hud);
(function tick(){const c=document.body.classList,here=game.mode!='menu'&&(c.contains('mycourt')||c.contains('inpark')||game.mode=='mypark');
 hud.hidden=!here;c.toggle('nohud',here&&hidden&&$('end').hidden&&rep.hidden&&!document.querySelector('.k2'));requestAnimationFrame(tick)})();
})();

'use strict';
(()=>{
const F="'Big Shoulders Display',system-ui",st=document.createElement('style'),art=(c,n)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 160 50' preserveAspectRatio='none'><defs><linearGradient id='m' x1='0' y1='0' x2='0' y2='1'><stop stop-color='#fff'/><stop offset='.45' stop-color='${c}'/><stop offset='1' stop-color='#17131f'/></linearGradient></defs><path d='M2 20L18 4H142L158 20L142 36H18Z' fill='#100d18' stroke='url(#m)' stroke-width='4'/><path d='M50 6Q80 42 110 6' fill='none' stroke='${c}' stroke-width='2' opacity='.6'/><path d='M58 36H102L95 48H65Z' fill='url(#m)'/><text x='80' y='46' font-family='sans-serif' font-size='10' font-weight='900' text-anchor='middle' fill='#fff'>LV ${n}</text></svg>`)}")`;
const COL=['#8b929e','#3fae5a','#2f7fe0','#14b8a6','#9b4dff','#e0243a','#ff7a1a','#ffc928'];
st.textContent=`#mk{position:fixed;inset:0;z-index:80;overflow:auto;color:#fff;font-family:${F};padding:calc(env(safe-area-inset-top,0px) + 8px) 8px 16px;background:radial-gradient(ellipse at 0 75%,#ff5a0088,#0000 30%),radial-gradient(ellipse at 100% 75%,#ff5a0088,#0000 30%),repeating-linear-gradient(0deg,#0000 0 46px,#0007 46px 49px),#1d1714}
#mk h1{text-align:center;margin:4px 0 10px;font:900 34px ${F};letter-spacing:2px;color:#e9dccb;text-shadow:0 3px 0 #000}#mk h1 i{display:inline-block;vertical-align:middle;width:44px;height:44px;line-height:40px;font-size:20px;border:3px solid #c9762f;border-radius:50%;margin-right:8px;color:#e79a4b}
.mkb{display:grid;grid-template-columns:31% 1fr;gap:8px}@media(orientation:portrait){.mkb{grid-template-columns:1fr}}
.mkh{text-align:center;border:2px solid #4a3a30;background:#0009}.mkh img{height:34vh;max-width:100%;object-fit:contain}.mkh b{display:block;font-size:28px;padding:8px;background:linear-gradient(#7a1410,#3a0806);border:2px solid #c9762f}
.mkg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mkg button{position:relative;padding:3px;border:2px solid #5a483b;background:linear-gradient(#171c2a,#05060a);color:#fff;font:900 13px ${F};text-transform:uppercase}
.mkg img{width:100%;height:14vh;object-fit:contain;display:block}.mkg small{display:block;color:#e79a4b}.mkg .on{border-color:#ffb45a;box-shadow:0 0 6px #fff,0 0 18px #ff6a00}.mkg .lk img{filter:brightness(.25)}
.mkf{display:flex;justify-content:center;gap:6px;margin-top:12px;flex-wrap:wrap}.mkf button{background:#000b;border:1px solid #5a483b;border-radius:20px;color:#fff;font:900 15px ${F};padding:10px 14px}.mkf i{font-style:normal;margin-right:6px}
.ntag[data-ban]{translate:calc(-50% + 20px) 2px;width:170px}.ntag[data-ban] svg{display:block;text-shadow:none}
.ntag:is([data-ban="7"],[data-ban="8"])::after{content:'';position:absolute;inset:-4px -8px 6px;z-index:-2;border-radius:20px;background:conic-gradient(#ff2a00,#ffd000,#ff6a00,#ff2a00,#ffd000,#ff2a00);filter:blur(7px);animation:fire .5s linear infinite alternate}
@keyframes shine{to{filter:brightness(1.6)}}@keyframes fire{to{filter:blur(9px) hue-rotate(20deg);transform:scale(1.07,1.25)}}
#cut{position:fixed;inset:0;z-index:90;background:linear-gradient(115deg,#3b0764 49.6%,#fff 50%,#7a0f1e 50.4%);display:flex;flex-direction:column;justify-content:space-around;color:#fff;font:italic 900 46px ${F};text-transform:uppercase;border-block:10vh solid #000}
#cut b{padding:0 24px;animation:in .45s ease-out}#cut b+b{text-align:right;animation-name:in2}#cut span{text-align:center;font-size:72px}@keyframes in{from{translate:-100% 0}}@keyframes in2{from{translate:100% 0}}
body.inmenu #logo{background:linear-gradient(#fff,#d8b4fe 40%,#7c3aed);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-stroke:1px #2e1065;text-shadow:none!important;filter:drop-shadow(0 0 8px #a855f7)}`;
document.head.append(st);
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
// player select: one screen used for both the park and MyPLAYER
let scr=null;const close=()=>{scr?.remove();scr=null};
function open(use,back){close();let cur=me.character.model;if(!CHARS[cur])cur='custom';
 const ids=Object.keys(CHARS).sort((a,b)=>lvOf(a)-lvOf(b)),img=id=>el('img',{src:id+'_card.png',alt:'',onerror(){this.style.visibility='hidden'}});
 const hero=el('div',{className:'mkh'}),grid=el('div',{className:'mkg'});
 const show=()=>{hero.replaceChildren(img(cur),el('b',{textContent:CHARS[cur]}));[...grid.children].forEach((c,i)=>c.classList.toggle('on',ids[i]==cur))};
 for(const id of ids){const c=btn('',()=>{if(locked(id))return;cur=id;show()});c.append(img(id),CHARS[id],el('small',{textContent:'Rank '+lvOf(id)}));if(id!='custom'&&!window.beaten?.(id))c.className='lk';grid.append(c)}
 const key=(s,col,t,f)=>{const b=btn('',f);b.append(el('i',{textContent:s,style:'color:'+col}),t);return b};
 scr=el('div',{id:'mk'},el('h1',{},el('i',{textContent:'GH'}),'Select Player'),el('div',{className:'mkb'},hero,grid),
  el('div',{className:'mkf'},key('✕','#6aa8ff','Select',()=>{close();use(cur)}),key('○','#ff6a6a','Back',()=>{close();back()}),
  key('□','#e08bff','Random',()=>{const a=ids.filter(i=>lvOf(i)<=myLevel());cur=a[Math.random()*a.length|0];show()}),
  key('△','#5fe0a0','Details',()=>flash(CHARS[cur]+' · Level '+lvOf(cur)+' · you are level '+myLevel()))));
 document.body.append(scr);show()}
window.openPlayerSelect=open;
const sel=$('sel'),press=q=>sel.querySelector(q)?.click();
new MutationObserver(()=>{if(sel.hidden)return close();setTimeout(()=>{if(!sel.hidden&&!scr)open(id=>{press('[data-s=p1]');press(`[data-c="${id}"]`);press('[data-a=go]')},()=>press('[data-a=back]'))})}).observe(sel,{attributes:true,attributeFilter:['hidden']});
const box=$('roster');if(box)new MutationObserver(()=>{if(box.hidden)return;const cards=[...box.querySelectorAll('.people button')];if(!cards.length||scr)return;
 open(id=>cards[Object.keys(CHARS).indexOf(id)].click(),()=>box.hidden=true)}).observe(box,{attributes:true,childList:true});
// level banners under every player's feet
// pins a banner under a player's feet and shrinks it with distance, so it stays the same size next to them
window.placeBan=(e,c,x,z)=>{const f=c.project([x,0,z]),h=c.project([x,2,z]),sel=$('sel');e.hidden=!f||!h||!!(sel&&!sel.hidden);if(e.hidden)return;
 const k=Math.min(1,Math.max(.2,(f[1]-h[1])/140));e.style.translate='none';e.style.transformOrigin='0 0';e.style.zIndex=1+Math.round(k*18);
 e.style.transform=`translate(${f[0]-85*k}px,${f[1]+2}px) scale(${k})`};
window.myBan=()=>{let b=0;try{b=+localStorage.getItem('ghh-ban')}catch{}return b||myLevel()};
const mine=el('div',{className:'ntag',hidden:true});document.body.append(mine);
const world=drawWorld;drawWorld=(c,s)=>{world(c,s);
 const show=game.mode!='menu';mine.hidden=!show;if(show){setBan(mine,me.profile.name,myBan());placeBan(mine,c,me.x,me.z)}};
const adm=$('adm');if(adm){const pick=el('select',{onchange(){try{localStorage.setItem('ghh-ban',this.value)}catch{}}},el('option',{value:0,textContent:'Banner: my real level'}),...COL.map((_,i)=>el('option',{value:i+1,textContent:i==7?'Equip Legend banner':'Equip level '+(i+1)+' banner'})));
 pick.style.cssText='width:100%;padding:13px;background:#120d22;color:#fff';try{pick.value=localStorage.getItem('ghh-ban')||0}catch{}adm.append(pick)}
// quick pregame walk-up card
window.vsCut=them=>{const d=el('div',{id:'cut'},el('b',{textContent:me.profile.name}),el('span',{textContent:'VS'}),el('b',{textContent:them||'Challenger'}));document.body.append(d);setTimeout(()=>d.remove(),2500)};
})();

document.head.appendChild(document.createElement('style')).textContent=`@media(orientation:portrait){#mk h1{font-size:22px;margin:0 0 4px}#mk h1 i{display:none}.mkh img{height:20vh}.mkh b{font-size:18px;padding:3px}.mkg img{height:7vh}.mkg button{font-size:11px}.mkf{position:sticky;bottom:0;margin-top:4px;background:#000d;padding:6px 0}}`;
// randomize: small menu closes after a pick; outfits leave only a slim buy bar
addEventListener('DOMContentLoaded',()=>{const any=a=>a[Math.random()*a.length|0],safe='env(safe-area-inset-bottom,0px)';
const box=el('div',{id:'rollbox',style:'position:absolute;z-index:60;top:calc(100% + 8px);right:0;display:none;gap:6px;padding:6px;border-radius:12px;background:#10162af2;box-shadow:0 6px 20px #000a'});
const bar=el('div',{style:`position:fixed;z-index:61;left:8px;bottom:calc(${safe} + 8px);display:none;gap:8px;align-items:center;padding:6px 8px;border-radius:24px;background:#10162af2;color:#ffe81a;font:800 15px system-ui`});
const clear=()=>{bar.style.display='none'},menu=v=>{box.style.display=v?'flex':'none'};
// the choice stays locked (small button) until it is changed with the arrow
const KINDS=[['Body',1,0],['Clothes',0,1],['Both',1,1]];let lock=null;try{lock=KINDS.find(k=>k[0]==localStorage.getItem('ghh-roll'))||null}catch{}
const css='min-height:32px;padding:0 10px;font-weight:800;font-size:13px;white-space:nowrap';
const roll=el('button',{type:'button',id:'roll',style:css+';margin-left:auto',onclick:()=>lock?go(lock[1],lock[2]):menu(box.style.display=='none')});
const change=el('button',{type:'button',id:'rollpick',textContent:'▾','aria-label':'Change what gets randomized',style:css,onclick:()=>menu(box.style.display=='none')});
const label=()=>{roll.textContent='🎲 '+(lock?lock[0]:'Random');change.hidden=!lock};
const choose=k=>{lock=k;try{localStorage.setItem('ghh-roll',k[0])}catch{}label();go(k[1],k[2])};
const go=(body,fit)=>{const p=me.profile,old=p.equipped;menu(0);clear();
 if(body){p.look.hair=Math.random()*DATA.hair.length|0;p.look.hairColor=any(['#17110e','#3b2416','#8a5a2b','#c9a24a','#7a1f1f']);p.look.skin=any(['#f1c7a5','#d9a074','#b5784f','#8a5433','#5c3a28','#3f2719'])}
 let pick=null;if(fit){pick={};for(const s of['top','bottom','shoes']){const id=window.deal('shop-'+s,Object.keys(DATA.clothing[s]).filter(k=>k!='none'));if(id)pick[s]=id}p.equipped={...old,...pick}}
 me.character.build(p);p.equipped=old;saveProfile();if(!pick)return;
 const total=Object.values(pick).length&&Object.entries(pick).reduce((n,[s,id])=>n+(p.owned.includes(id)?0:DATA.clothing[s][id].price||0),0);
 bar.replaceChildren(el('button',{type:'button',textContent:total?'Buy '+total+' VC':'Wear it',onclick:()=>{if(p.vc<total){flash('Not enough VC');return}p.vc-=total;for(const s in pick){if(!p.owned.includes(pick[s]))p.owned.push(pick[s]);p.equipped[s]=pick[s]}saveProfile();me.character.build(p);clear()}}),
  el('button',{type:'button',textContent:'✕','aria-label':'Cancel',onclick:()=>{clear();me.character.build(p)}}));bar.style.display='flex'};
box.append(...KINDS.map(k=>el('button',{type:'button',textContent:k[0],style:'min-height:40px;padding:0 14px;font-weight:800',onclick:()=>choose(k)})));
document.body.append(bar);
const head=document.querySelector('#panel .bar');if(head){head.style.position='relative';head.append(roll,change,box)}label();
// leaving the screen closes the popup and drops an unbought preview
const panel=$('panel');new MutationObserver(()=>{if(!panel.hidden)return;menu(0);if(bar.style.display!='none'){clear();me.character.build(me.profile)}}).observe(panel,{attributes:true,attributeFilter:['hidden']});
document.getElementById('back')?.addEventListener('click',()=>{menu(0);if(bar.style.display!='none'){clear();me.character.build(me.profile)}})});

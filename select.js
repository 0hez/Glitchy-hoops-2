'use strict';
(()=>{
const F="'Big Shoulders Display',system-ui",st=document.createElement('style');
const COL=['#8b929e','#3fae5a','#2f7fe0','#14b8a6','#9b4dff','#e0243a','#ff7a1a','#ffc928'];
st.textContent=`#mk{position:fixed;inset:0;z-index:80;overflow:auto;color:#fff;font-family:${F};padding:calc(env(safe-area-inset-top,0px) + 8px) 8px 16px;background:radial-gradient(ellipse at 0 75%,#ff5a0088,#0000 30%),radial-gradient(ellipse at 100% 75%,#ff5a0088,#0000 30%),repeating-linear-gradient(0deg,#0000 0 46px,#0007 46px 49px),#1d1714}
#mk h1{text-align:center;margin:4px 0 10px;font:900 34px ${F};letter-spacing:2px;color:#e9dccb;text-shadow:0 3px 0 #000}#mk h1 i{display:inline-block;vertical-align:middle;width:44px;height:44px;line-height:40px;font-size:20px;border:3px solid #c9762f;border-radius:50%;margin-right:8px;color:#e79a4b}
.mkb{display:grid;grid-template-columns:31% 1fr;gap:8px}@media(orientation:portrait){.mkb{grid-template-columns:1fr}}
.mkh{text-align:center;border:2px solid #4a3a30;background:#0009}.mkh img{height:34vh;max-width:100%;object-fit:contain}.mkh b{display:block;font-size:28px;padding:8px;background:linear-gradient(#7a1410,#3a0806);border:2px solid #c9762f}
.mkg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.mkg button{position:relative;padding:3px;border:2px solid #5a483b;background:linear-gradient(#171c2a,#05060a);color:#fff;font:900 13px ${F};text-transform:uppercase}
.mkg img{width:100%;height:14vh;object-fit:contain;display:block}.mkg small{display:block;color:#e79a4b}.mkg .on{border-color:#ffb45a;box-shadow:0 0 6px #fff,0 0 18px #ff6a00}.mkg .lk img{filter:brightness(.25)}
.mkf{display:flex;justify-content:center;gap:6px;margin-top:12px;flex-wrap:wrap}.mkf button{background:#000b;border:1px solid #5a483b;border-radius:20px;color:#fff;font:900 15px ${F};padding:10px 14px}.mkf i{font-style:normal;margin-right:6px}
.ntag[data-ban]{translate:calc(-50% + 20px) 4px;min-width:104px;padding:5px 14px 5px 26px;text-align:center;text-transform:uppercase;font:900 13px ${F};border:2px solid var(--c);background:linear-gradient(100deg,#0b0b10 45%,var(--c));clip-path:none}
.ntag[data-ban]::before{content:attr(data-ban);position:absolute;left:-9px;top:50%;translate:0 -50%;width:24px;height:24px;line-height:24px;rotate:0deg;border-radius:50%;background:var(--c);border:2px solid #fff}
${COL.map((c,i)=>`.ntag[data-ban="${i+1}"]{--c:${c}}`).join('')}
.ntag:is([data-ban="3"],[data-ban="4"],[data-ban="5"],[data-ban="6"],[data-ban="7"],[data-ban="8"]){border-width:3px 8px;border-style:double solid}
.ntag:is([data-ban="5"],[data-ban="6"],[data-ban="7"],[data-ban="8"]){box-shadow:0 -7px 0 -3px var(--c),0 0 12px var(--c)}
.ntag[data-ban="8"]{background:linear-gradient(110deg,#7a5200,#ffd84a,#fff6c2,#ffb800,#7a5200);background-size:300% 100%;animation:shine 1.6s linear infinite;color:#2a1800;text-shadow:0 1px #fff8;border-color:#fff1a8}
.ntag:is([data-ban="7"],[data-ban="8"])::after{content:'';position:absolute;inset:-9px -14px;z-index:-1;border-radius:14px;background:conic-gradient(#ff2a00,#ffd000,#ff6a00,#ff2a00,#ffd000,#ff2a00);filter:blur(6px);animation:fire .5s linear infinite alternate}
@keyframes shine{to{background-position:-300% 0}}@keyframes fire{to{filter:blur(9px) hue-rotate(20deg);transform:scale(1.07,1.25)}}
#cut{position:fixed;inset:0;z-index:90;background:linear-gradient(115deg,#3b0764 49.6%,#fff 50%,#7a0f1e 50.4%);display:flex;flex-direction:column;justify-content:space-around;color:#fff;font:italic 900 46px ${F};text-transform:uppercase;border-block:10vh solid #000}
#cut b{padding:0 24px;animation:in .45s ease-out}#cut b+b{text-align:right;animation-name:in2}#cut span{text-align:center;font-size:72px}@keyframes in{from{translate:-100% 0}}@keyframes in2{from{translate:100% 0}}
body.inmenu #carousel{position:fixed!important;top:calc(env(safe-area-inset-top,0px) + 56px);bottom:auto!important;left:0;right:0;display:flex!important;overflow-x:auto;gap:4px;padding:0 8px;z-index:30}
body.inmenu #carousel .tile{background:none!important;border:0!important;transform:none!important;width:auto!important;min-width:0!important;height:auto!important;min-height:0!important;padding:8px 10px!important;font:900 16px ${F};color:#fff;box-shadow:none!important}
body.inmenu #carousel .tile>:not(b){display:none!important}body.inmenu #carousel .tile.sel{border-bottom:3px solid #fff!important;filter:drop-shadow(0 0 8px #fff)}
#info2{position:fixed;left:18px;right:30%;top:30%;z-index:30;color:#fff;font:700 15px system-ui;text-shadow:0 2px 4px #000}body:not(.inmenu) #info2{display:none}#info2 h2{font:900 38px ${F};margin:0}#info2 button{background:#ef3b47;border:0;border-radius:30px;color:#fff;font:900 17px ${F};padding:12px 24px}
body.inmenu #logo{background:linear-gradient(#fff,#d8b4fe 40%,#7c3aed);-webkit-background-clip:text;background-clip:text;color:transparent!important;-webkit-text-stroke:1px #2e1065;text-shadow:none!important;filter:drop-shadow(0 0 8px #a855f7)}`;
document.head.append(st);
const btn=(t,f)=>el('button',{type:'button',textContent:t,onclick:f});
// player select: one screen used for both the park and MyPLAYER
let scr=null;const close=()=>{scr?.remove();scr=null};
function open(use,back){close();let cur=me.character.model;if(!CHARS[cur])cur='custom';
 const ids=Object.keys(CHARS).sort((a,b)=>lvOf(a)-lvOf(b)),img=id=>el('img',{src:id+'_card.png',alt:'',onerror(){this.style.visibility='hidden'}});
 const hero=el('div',{className:'mkh'}),grid=el('div',{className:'mkg'});
 const show=()=>{hero.replaceChildren(img(cur),el('b',{textContent:CHARS[cur]}));[...grid.children].forEach((c,i)=>c.classList.toggle('on',ids[i]==cur))};
 for(const id of ids){const c=btn('',()=>{if(locked(id))return;cur=id;show()});c.append(img(id),CHARS[id],el('small',{textContent:'Level '+lvOf(id)}));if(lvOf(id)>myLevel())c.className='lk';grid.append(c)}
 const key=(s,col,t,f)=>{const b=btn('',f);b.append(el('i',{textContent:s,style:'color:'+col}),t);return b};
 scr=el('div',{id:'mk'},el('h1',{},el('i',{textContent:'GH'}),'Select Player'),el('div',{className:'mkb'},hero,grid),
  el('div',{className:'mkf'},key('✕','#6aa8ff','Select',()=>{close();use(cur)}),key('○','#ff6a6a','Back',()=>{close();back()}),
  key('□','#e08bff','Random',()=>{const a=ids.filter(i=>lvOf(i)<=myLevel());cur=a[Math.random()*a.length|0];show()}),
  key('△','#5fe0a0','Details',()=>flash(CHARS[cur]+' · Level '+lvOf(cur)+' · you are level '+myLevel()))));
 document.body.append(scr);show()}
const sel=$('sel'),press=q=>sel.querySelector(q)?.click();
new MutationObserver(()=>{if(sel.hidden)return close();setTimeout(()=>{if(!sel.hidden&&!scr)open(id=>{press('[data-s=p1]');press(`[data-c="${id}"]`);press('[data-a=go]')},()=>press('[data-a=back]'))})}).observe(sel,{attributes:true,attributeFilter:['hidden']});
const box=$('roster');if(box)new MutationObserver(()=>{if(box.hidden)return;const cards=[...box.querySelectorAll('.people button')];if(!cards.length||scr)return;
 open(id=>cards[Object.keys(CHARS).indexOf(id)].click(),()=>box.hidden=true)}).observe(box,{attributes:true,childList:true});
// level banners under every player's feet
window.myBan=()=>{let b=0;try{b=+localStorage.getItem('ghh-ban')}catch{}return b||myLevel()};
const mine=el('div',{className:'ntag',hidden:true});document.body.append(mine);
const world=drawWorld;drawWorld=(c,s)=>{world(c,s);const p=game.mode!='menu'&&c.project([me.x,0,me.z]);mine.hidden=!p;
 if(p){mine.dataset.ban=myBan();mine.textContent=me.profile.name;mine.style.transform=`translate(${p[0]-20}px,${p[1]+4}px)`}};
const adm=$('adm');if(adm){const pick=el('select',{onchange(){try{localStorage.setItem('ghh-ban',this.value)}catch{}}},el('option',{value:0,textContent:'Banner: my real level'}),...COL.map((_,i)=>el('option',{value:i+1,textContent:i==7?'Equip Legend banner':'Equip level '+(i+1)+' banner'})));
 pick.style.cssText='width:100%;padding:13px;background:#120d22;color:#fff';try{pick.value=localStorage.getItem('ghh-ban')||0}catch{}adm.append(pick)}
// quick pregame walk-up card
window.vsCut=them=>{const d=el('div',{id:'cut'},el('b',{textContent:me.profile.name}),el('span',{textContent:'VS'}),el('b',{textContent:them||'Challenger'}));document.body.append(d);setTimeout(()=>d.remove(),2500)};
// menu tabs: tap a tab to read it, then Enter
const car=$('carousel'),info=el('div',{id:'info2'});document.body.append(info);let go=false;
car.addEventListener('click',e=>{const t=e.target.closest('.tile');if(!t||go)return;e.stopPropagation();e.preventDefault();
 for(const x of car.children)x.classList.toggle('sel',x==t);const n=t.querySelector('b').textContent;
 info.replaceChildren(el('h2',{textContent:n}),el('p',{textContent:t.querySelector('span')?.textContent||''}),btn('Enter '+n,()=>{go=true;t.click();go=false}))},true);
[...car.children].find(t=>!t.hidden)?.click();
})();

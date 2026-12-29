'use strict';
// Logo, settings, one-time name, player select screen, developer console, banners and lock.
(()=>{
const st=document.createElement('style');st.textContent=`#who,#mbtn,.padbtn{display:none!important}body:not(.inmenu) #devb{display:none!important}
#logo{position:fixed;z-index:15;right:10px;top:calc(env(safe-area-inset-top,0px) + 8px);perspective:300px;pointer-events:none;display:none;font:italic 900 15px/1 system-ui;color:#fff;text-align:center}
body.inmenu #logo{display:block}#logo div{animation:spin3d 4s ease-in-out infinite;text-shadow:1px 1px #e0243a,2px 2px #a5152a,3px 3px #600}#logo b{display:block;color:#ffb52e}
@keyframes spin3d{0%,100%{transform:rotateY(-35deg) rotateX(8deg)}50%{transform:rotateY(35deg) rotateX(-8deg)}}
.k2{position:fixed;inset:0;z-index:55;overflow:auto;color:#fff;font:700 13px system-ui;background:linear-gradient(115deg,#3a0610,#0b0c10 40%,#15161c 75%,#4a0814);padding:calc(env(safe-area-inset-top,0px) + 10px) 12px calc(env(safe-area-inset-bottom,0px) + 10px)}
.k2 header{display:flex;justify-content:space-between;align-items:center;border-bottom:3px solid #e0243a;padding-bottom:6px;font:italic 900 20px system-ui}.k2 header span{color:#ffb52e;font-size:12px}.k2 header i{color:#e0243a}
.k2 main{display:grid;grid-template-columns:34% 1fr;gap:10px;margin:12px 0}
.hero{text-align:center;align-self:end}.hero img{width:100%;height:46vh;object-fit:contain;filter:drop-shadow(0 12px 8px #000)}.plate{background:#000d;border:1px solid #666;border-radius:6px;padding:6px;font-size:18px}.plate small{display:block;font-size:11px;color:#bbb}
.cards{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;align-content:start}@media(orientation:landscape){.cards{grid-template-columns:repeat(4,1fr)}.hero img{height:55vh}}
.cards button{padding:0;border:1px solid #555;border-radius:5px;background:linear-gradient(#2b2d35,#0d0e12);color:#fff;font:800 12px system-ui;text-transform:uppercase;box-shadow:0 8px 10px -6px #000}
.cards button.on{border:2px solid #ffc53d;box-shadow:0 0 14px #ffb000}.cards img{width:100%;height:13vh;object-fit:contain;display:block}.cards span{display:block;background:#000;padding:4px}
.k2 footer{display:flex;flex-wrap:wrap;gap:8px;border-top:1px solid #444;padding-top:8px}.k2 footer button,.row2{border:0;background:#000a;color:#fff;font:700 13px system-ui;padding:10px;border-radius:5px}
.k2 footer i{font-style:normal;border:2px solid;border-radius:50%;display:inline-block;width:18px;height:18px;line-height:18px;margin-right:5px}
.row2{display:block;width:100%;margin:8px 0;text-align:left;border-left:6px solid #e0243a;padding:15px}
#devp{background:#0a0d14f5!important;border:1px solid #2fe39a!important;border-radius:14px!important;box-shadow:0 0 30px #2fe39a44!important;color:#e8fff5}
#devp button{background:linear-gradient(#1d2636,#111724)!important;color:#e8fff5!important;border:1px solid #2b3a55!important;border-radius:8px!important}
#adm{border:1px solid #2fe39a55;border-radius:10px;padding:10px;margin:8px 0;font:700 13px ui-monospace,monospace}#adm input{width:100%;box-sizing:border-box;margin:4px 0;padding:9px;background:#05070b;color:#fff;border:1px solid #2b3a55;border-radius:6px}#adm button{margin:3px;padding:9px}
#banner{position:fixed;z-index:62;left:8px;right:8px;top:calc(env(safe-area-inset-top,0px) + 4px);background:linear-gradient(90deg,#e0243a,#7a0f1e);color:#fff;text-align:center;font:800 14px system-ui;padding:10px;border-radius:8px}
#lock{position:fixed;inset:0;z-index:60;background:#07080cf7;color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;padding:30px;text-align:center;font:900 22px system-ui}
#pin{position:fixed;z-index:46;left:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 8px);background:#000c;color:#2fe39a;font:700 12px ui-monospace,monospace;padding:5px 9px;border-radius:6px}
#banner[hidden],#lock[hidden],#pin[hidden]{display:none}`;st.textContent+=`.sgrid{display:grid;gap:8px;margin:10px 0}@media(orientation:landscape){.sgrid{grid-template-columns:2fr 1fr}}
.slist{background:#0b0d18e6}.slist button{display:flex;justify-content:space-between;width:100%;border:0;border-bottom:1px solid #2a2d42;background:none;color:#fff;font:700 13px system-ui;padding:13px 12px;text-align:left}
.slist button.on{background:#d8e84a;color:#111}.sside{background:#141830;padding:10px}.sside p{margin:4px 0 14px;font-weight:500}.sside button{display:block;width:100%;border:0;background:#05060c;color:#fff;font:800 13px system-ui;padding:11px;margin:5px 0}`;
st.textContent+='body.inmenu #vc{margin-right:78px}';document.head.append(st);
const btn=(t,f,c)=>el('button',{type:'button',textContent:t,className:c||'',onclick:f}),get=k=>{try{return localStorage.getItem(k)}catch{return null}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const logo=el('div',{id:'logo'},el('div',{textContent:'GLITCHY'},el('b',{textContent:'HOOPS'})));document.body.append(logo);
const padBtn=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Controls'));padBtn?.classList.add('padbtn');
// name: asked once, changed in Settings
function askName(then){const n=prompt('Your player name',me.profile.name)?.trim().slice(0,14);if(!n)return;me.profile.name=profile.name=n;saveProfile();put('ghh-named','1');put('ghh-tag',n);then?.()}
const tiles=[...$('carousel').children],online=tiles.find(t=>t.querySelector('b').textContent=='Online'),go=online.onclick;
online.onclick=e=>get('ghh-named')?go.call(online,e):askName(()=>go.call(online,e));
function screen(title,right,body,foot){const s=el('div',{className:'k2'},el('header',{},el('div',{},el('i',{textContent:'GLITCHY '}),title),el('span',{textContent:right})),body,el('footer',{},...foot));document.body.append(s);return s}
const key=(sym,text,f)=>{const b=btn('',f);b.append(el('i',{textContent:sym}),text);return b};
const swipeBtn=()=>[...$('pad').querySelectorAll('button.pick')].find(b=>b.textContent=='Swipe'||b.textContent=='Buttons');
const setClean=on=>{put('ghh-clean',on?'1':'');document.body.classList.toggle('clean',on)};setClean(!!get('ghh-clean'));
// [label, help, choices or null, current value, apply]
const ROWS=[
 ['Player Name','The name other players see online.',null,()=>me.profile.name,again=>askName(again)],
 ['Shot Input','Hold the right side of the screen to fill the meter, or use only the Shoot button.',['Hold Screen','Button Only'],()=>get('ghh-hold')=='off'?1:0,i=>put('ghh-hold',i?'off':'')],
 ['Dribble Controls','Dribble with on-screen buttons, or by swiping the right side.',['Buttons','Swipe'],()=>get('ghh-swipe')=='1'?1:0,i=>{if((get('ghh-swipe')=='1'?1:0)!=i)swipeBtn()?.click()}],
 ['On-Screen Buttons','Hidden leaves the scoreboard and Pause on screen.',['Shown','Hidden'],()=>get('ghh-clean')?1:0,i=>setClean(!!i)],
 ['Controller Mapping','Change the buttons on a connected gamepad.',null,()=>'Edit',(_,close)=>{close();padBtn?.click()}],
 ['Soundtrack','Pick songs or add your own.',null,()=>'Open',(_,close)=>{close();$('mbtn')?.click()}],
 ['Move My Save','Copy your player to another web address.',null,()=>'Open',()=>location.href='transfer.html']];
function settings(at=0){const list=el('div',{className:'slist'}),side=el('div',{className:'sside'});
 const close=()=>s.remove(),draw=()=>{const scroll=list.scrollTop;
  list.replaceChildren(...ROWS.map((r,i)=>{const v=r[3]();return btn('',()=>{at=i;draw()},i==at?'on':'')}));
  [...list.children].forEach((b,i)=>{const r=ROWS[i],v=r[3]();b.append(el('span',{textContent:r[0]}),el('span',{textContent:r[2]?r[2][v]:v}))});
  const[,help,opts,value,apply]=ROWS[at];
  side.replaceChildren(el('p',{textContent:help}),...(opts?opts.map((o,i)=>btn((value()==i?'✅ ':'')+o,()=>{apply(i);draw()})):[btn(at==0?'Change name':'Open',()=>apply(draw,close))]));list.scrollTop=scroll};
 const s=screen('Controller Settings','This change will affect '+me.profile.name,el('div',{className:'sgrid'},list,side),
  [key('△','Reset to default',()=>{ROWS.forEach(r=>r[2]&&r[4](0));draw()}),key('○','Back',close)]);draw()}
const gear=el('button',{className:'tile',type:'button',onclick:()=>settings()},el('b',{textContent:'Settings'}),el('span',{textContent:'Name, controls, music'}));gear.style.setProperty('--hue','#e0243a');$('carousel').append(gear);
// select player screen
function picker(src){const home=src[0].closest('.people').parentElement;let sel=0;
 const big=el('img',{alt:''}),name=el('div'),info=el('small'),cards=el('div',{className:'cards'});
 const close=()=>{s.remove();home.hidden=true},confirm=()=>{s.remove();src[sel].click()};
 const show=i=>{sel=i;const img=src[i].querySelector('img');big.src=img.src;name.textContent=src[i].querySelector('strong').textContent;const p=me.profile;info.textContent=[p.position,p.height&&Math.floor(p.height/12)+"'"+p.height%12+'"',p.weight&&p.weight+' lbs'].filter(Boolean).join(' | ');[...cards.children].forEach((c,j)=>c.classList.toggle('on',i==j))};
 src.forEach((b,i)=>cards.append(el('button',{type:'button',onclick:()=>show(i)},el('img',{src:b.querySelector('img').src,alt:''}),el('span',{textContent:b.querySelector('strong').textContent}))));
 const s=screen('SELECT PLAYER','♛ MyCAREER',el('main',{},el('div',{className:'hero'},big,el('div',{className:'plate'},name,info)),cards),
  [key('✕','Select',confirm),key('○','Back',close),key('□','Random Player',()=>show(Math.random()*src.length|0)),key('≡','View Details',()=>alert([name.textContent,...[...src[sel].children].slice(2).map(c=>c.textContent)].join('\n')))]);show(0);
 // some portraits are drawn a moment later, so keep copying them
 const sync=setInterval(()=>{if(!s.isConnected)return clearInterval(sync);src.forEach((b,i)=>{const u=b.querySelector('img').src,c=cards.children[i].querySelector('img');if(c.src!=u)c.src=u;if(i==sel&&big.src!=u)big.src=u})},300)}
const oldOpen=openPanel;openPanel=(n,...a)=>{oldOpen(n,...a);if(n=='builder'){const src=[...document.querySelectorAll('.people>button')];if(src.length)picker(src)}};
// banner, lock, developer console
let adminKey='',last={};const banner=el('div',{id:'banner',hidden:true}),lockText=el('div'),lock=el('div',{id:'lock',hidden:true},lockText,btn('Developer',()=>{adminKey=prompt('Admin key')||'';cmd('check')},'row2')),pin=el('div',{id:'pin',hidden:true});
document.body.append(banner,lock,pin);
const cmd=(c,text)=>net.send({t:'admin',key:adminKey,cmd:c,text});
const status=el('div',{textContent:'Enter your admin key'}),keyIn=el('input',{type:'password',placeholder:'Admin key'}),msgIn=el('input',{placeholder:'Message for players'});
const act=(t,c)=>btn(t,()=>{adminKey=keyIn.value||adminKey;cmd(c,msgIn.value)});
const adm=el('div',{id:'adm'},el('div',{textContent:'● LIVE SERVER CONSOLE'}),status,keyIn,msgIn,act('Connect','check'),act('Lock game','lock'),act('Unlock','unlock'),act('Send banner','banner'),btn('Clear banner',()=>cmd('banner','')),
 btn('Pin or unpin online count',()=>{put('ghh-pin',get('ghh-pin')?'':'1');paint()}));
const pane=$('devp');new MutationObserver(()=>{if(pane.dataset.w!='login'&&pane.children.length&&!pane.contains(adm))pane.prepend(adm)}).observe(pane,{childList:true,attributes:true});
let online_=0,ok=false;
function paint(){banner.hidden=!last.banner;banner.textContent=last.banner||'';lock.hidden=!last.lock||ok;lockText.textContent=last.msg||'';pin.hidden=!(ok&&get('ghh-pin'));pin.textContent='Online: '+online_;
 if(ok)status.textContent=`Online: ${online_} · Game ${last.lock?'LOCKED':'open'}`}
window.onServer=d=>{if(d.t=='state')last=d;else{ok=d.ok;if(ok)online_=d.online;else status.textContent='Wrong key, or ADMIN_KEY is not set in Render'}paint()};
setInterval(()=>{document.body.classList.toggle('inmenu',game.mode=='menu');if(ok)cmd('check')},1500);
})();
// Developer buttons show only on devices that opened the link ending in #owner (#notowner undoes it).
(()=>{const css=document.createElement('style');css.textContent='body:not(.owner) #devb,body:not(.owner) #lock button{display:none!important}';document.head.append(css);
const check=()=>{try{if(location.hash=='#owner')localStorage.setItem('ghh-owner','1');if(location.hash=='#notowner')localStorage.removeItem('ghh-owner');document.body.classList.toggle('owner',!!localStorage.getItem('ghh-owner'))}catch{}};
addEventListener('hashchange',check);check()})();

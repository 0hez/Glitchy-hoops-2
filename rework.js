'use strict';
(()=>{
const css=document.createElement('style');css.textContent=`#score,#info,#vs,#who,body.online:not(.match) #sb{display:none!important}
body.online .tag,body.online .gbtn+.gbtn{display:none!important}
body.online:not(.match) #pad button:not([data-a=shoot]):not([data-a=dunk]){visibility:hidden}
#gate{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:28px;background:radial-gradient(circle at 80% 15%,#3b1670,#05040a 65%);color:#fff;font-family:'Big Shoulders Display',system-ui;text-transform:uppercase}
#gate h1{margin:0;font-size:46px;border-left:8px solid #a855f7;padding-left:12px}
#gate input{font:800 26px 'Big Shoulders Display',system-ui;padding:14px;background:#0009;color:#fff;border:0;border-bottom:4px solid #a855f7}
#gate button{font:900 22px 'Big Shoulders Display',system-ui;padding:14px;background:#e0243a;color:#fff;border:0;border-radius:30px;text-transform:uppercase}
#logo{font:900 italic 64px 'Big Shoulders Display',system-ui!important;color:#c084fc!important;text-shadow:0 0 8px #a855f7,0 0 26px #7c3aed,3px 3px 0 #3b0764;animation:gh 2.4s ease-in-out infinite alternate}
@keyframes gh{to{filter:brightness(1.5) drop-shadow(0 0 14px #d8b4fe)}}`;
document.head.append(css);
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
window.nameGate=done=>{if($('gate'))return;
 const i=el('input',{maxLength:14,placeholder:'Player name',value:get('ghh-tag')||''});
 const g=el('div',{id:'gate'},el('h1',{textContent:'Create your player name'}),i,el('button',{type:'button',textContent:'Continue',onclick:()=>{const n=i.value.trim();if(!n)return i.focus();g.remove();done(n)}}));
 document.body.append(g)};
if(!get('ghh-named'))nameGate(n=>{me.profile.name=profile.name=n;saveProfile();try{localStorage.setItem('ghh-named','1');localStorage.setItem('ghh-tag',n)}catch{}});
const logo=$('logo');if(logo)logo.textContent='GH';
for(const t of $('carousel').children)if(t.querySelector('b').textContent=='Practice Court'){t.hidden=true;t.style.display='none'}
let now=null;window.ghMatch=m=>{now=m;document.body.classList.toggle('match',!!m);document.body.classList.toggle('online',!!window.ghOnline)};
const label=(i,t)=>sb.children[i].firstChild.nodeValue=t;
const end=endGame;endGame=(won,title)=>{end(won,title);if(!parkCourt())return;$('end').hidden=true;
 setTimeout(()=>{if(game.mode=='menu'||game.mode=='mypark')return;won?shootAround():walkOff();$('end').hidden=true},1500)};
const prev=update;update=dt=>{prev(dt);if(!window.ghOnline){label(0,'OPPONENT');label(1,'YOUR TEAM');return}
 if(!now)return;const n=sb.querySelectorAll('b');label(0,now.name);n[0].textContent=now.them;label(1,me.profile.name);n[1].textContent=now.me;sb.lastChild.textContent='21'};
})();

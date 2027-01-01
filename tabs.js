'use strict';
(()=>{
// the name you typed is your name everywhere, whichever player you pick
const keepName=()=>{let n;try{n=localStorage.getItem('ghh-tag')}catch{}if(n&&me.profile.name!=n)me.profile.name=profile.name=n};
keepName();setInterval(keepName,200);
const st=document.createElement('style');st.textContent=`.tag,body.inmenu #carousel,body.inmenu #logo,#info2{display:none!important}
#gm{position:fixed;inset:0;z-index:30;pointer-events:none;color:#fff;font-family:Montserrat,Inter,system-ui,sans-serif}body:not(.inmenu) #gm{display:none}
#gm button{pointer-events:auto;background:none;border:0;color:#fff;font-family:inherit;padding:0;cursor:pointer}
#gm .brand{position:absolute;top:calc(env(safe-area-inset-top,0px) + 4%);left:4%;font:italic 900 clamp(22px,3vw,34px) 'Big Shoulders Display',system-ui}#gm .brand b{color:#E02828}
#gm nav{position:absolute;top:calc(env(safe-area-inset-top,0px) + 11%);left:4%;right:0;display:flex;gap:24px;overflow-x:auto;padding:0 12px 14px 0;pointer-events:auto;scrollbar-width:none}
#gm nav button{position:relative;white-space:nowrap;font-weight:700;font-size:clamp(14px,1.9vw,20px);opacity:.85;padding:8px 2px;transition:transform .2s}
#gm nav button.on{opacity:1;transform:translateY(4px);background:radial-gradient(ellipse at 50% 100%,#fff6,#fff0 70%)}
#gm nav button.on::after{content:'';position:absolute;bottom:0;left:-5%;width:110%;height:3px;background:#fff}
#gm section{position:absolute;top:38%;left:12%;right:6%;max-width:440px;text-shadow:0 2px 6px #000;transition:opacity .2s,transform .2s}#gm section.out{opacity:0;transform:translateY(10px)}
#gm h2{margin:0;font-size:clamp(24px,3.2vw,38px);font-weight:800}#gm .tags{margin-top:6px;color:#E02828;font-weight:700;font-size:13px}
#gm p{margin:12px 0 0;line-height:1.4;font-size:15px;color:#eee}
#gm .go{margin-top:22px;background:#E02828;border-radius:999px;padding:10px 24px 10px 10px;font-weight:800;font-size:15px;box-shadow:0 0 20px rgba(224,40,40,.45);display:flex;align-items:center;gap:10px}
#gm .go i{font-style:normal;width:26px;height:26px;line-height:26px;border-radius:50%;background:#111}`;document.head.append(st);
const INFO={'MyCAREER':['Pick a player|Beat them all|First to 21','Beat every player in order. Earn REP and unlock each one you beat.'],
 'Online':['Walk the park|Find a court|Win streaks','Walk around with other players and take the next game on any court.'],
 'MyPLAYER':['Create|Unlock|Customize','Build your player and unlock new ones as you level up.'],
 'Locker Room':['Clothes|Shoes|Style','Change your gear before you step on the court.']};
const tiles=[...$('carousel').children].filter(t=>!t.hidden&&t.style.display!='none');
const nav=el('nav'),sec=el('section');let at=0;
const enter=()=>tiles[at].click();
const draw=()=>{const t=tiles[at],n=t.querySelector('b').textContent,[tags,desc]=INFO[n]||['',t.querySelector('span')?.textContent||''];
 sec.replaceChildren(el('h2',{textContent:n}),el('div',{className:'tags',textContent:tags.split('|').join('  |  ')}),el('p',{textContent:desc}),
  el('button',{type:'button',className:'go',onclick:enter},el('i',{textContent:'✕'}),'Enter '+n));sec.classList.remove('out')};
const pick=i=>{at=(i+tiles.length)%tiles.length;[...nav.children].forEach((b,j)=>b.classList.toggle('on',j==at));sec.classList.add('out');setTimeout(draw,160)};
tiles.forEach((t,i)=>nav.append(el('button',{type:'button',textContent:t.querySelector('b').textContent,onclick:()=>pick(i)})));
document.body.append(el('div',{id:'gm'},el('div',{className:'brand'},el('b',{textContent:'GH '}),'HOOPS'),nav,sec));pick(0);
const inMenu=()=>document.body.classList.contains('inmenu')&&!$('gate')&&$('panel').hidden&&(!$('rep')||$('rep').hidden);
addEventListener('keydown',e=>{if(!inMenu())return;if(e.key=='ArrowLeft')pick(at-1);if(e.key=='ArrowRight')pick(at+1);if(e.key=='Enter'){e.preventDefault();enter()}});
let was=[];(function pad(){const g=navigator.getGamepads?.()[0];if(g){const hit=i=>g.buttons[i]?.pressed&&!was[i];if(inMenu()){if(hit(4)||hit(14))pick(at-1);if(hit(5)||hit(15))pick(at+1);if(hit(0))enter()}was=g.buttons.map(b=>b.pressed)}requestAnimationFrame(pad)})();
})();

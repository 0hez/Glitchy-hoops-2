'use strict';
// Phone: who is in the game, where they are, join their park or MyCourt. Nothing else lives here: owner tools are in MOD and the developer tool.
(()=>{
const NAMES={city:'City Blocks',night:'Cilantro Beach',alps:'Alpine Village'};
const make=(tag,props,...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
document.head.append(make('style',{textContent:`#phbtn{position:fixed;z-index:60;left:8px;top:45%;width:44px;height:44px;border-radius:12px;border:1px solid #fff6;background:#000b;font-size:22px}
#phone{position:fixed;z-index:2147483001;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 10px);width:min(268px,72vw);height:min(540px,70vh);box-sizing:border-box;padding:7px;border-radius:44px;background:linear-gradient(145deg,#8d8f98,#16161a 22%,#000 75%,#6d6f78);box-shadow:0 0 0 1px #c9ccd6,0 24px 60px #000c;transform:translateY(130%) rotate(9deg);transition:transform .45s cubic-bezier(.2,1.15,.35,1);color:#fff;font:600 13px -apple-system,system-ui}
#phone.up{transform:none}#phone:before,#phone:after{content:'';position:absolute;width:3px;border-radius:3px;background:#8d8f98}#phone:before{left:-3px;top:100px;height:74px}#phone:after{right:-3px;top:130px;height:52px}
#phone .screen{height:100%;display:flex;flex-direction:column;overflow:hidden;border-radius:37px;background:radial-gradient(circle at 80% 0,#7b3ff2aa,transparent 55%),radial-gradient(circle at 0 100%,#ff7a2faa,transparent 55%),#0d0b18}
#phone .bar{display:flex;justify-content:space-between;align-items:center;padding:9px 20px 4px;font-size:12px}#phone .island{width:76px;height:22px;border-radius:12px;background:#000}
#phone h3{margin:8px 16px;font-size:21px}#phone .body{flex:1;overflow:auto;padding:0 10px}
#phone .p{background:#ffffff17;border:1px solid #ffffff1f;border-radius:18px;padding:8px;margin:7px 0}#phone .row{display:flex;gap:10px;align-items:center;width:100%;padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left}
#phone img{width:46px;height:46px;flex:none;border-radius:50%;background:#33294a;border:2px solid #ff9a4d}#phone small{display:block;opacity:.65;font-size:11px;font-weight:500}
#phone .join{display:block;margin:5px 0 0 56px;padding:3px 9px;border:0;border-radius:20px;background:#ff7a2f;color:#fff;font:700 9px system-ui}
#phone .songs button{display:block;width:100%;margin:4px 0;padding:8px;border:0;border-radius:10px;background:#ffffff1f;color:#fff;font:600 12px system-ui}#phone input,#phone textarea{box-sizing:border-box;width:100%;padding:9px;border:0;border-radius:12px;background:#fff;color:#111;font:500 16px system-ui;user-select:text;-webkit-user-select:text}#phone textarea{height:240px}#phone form{margin:8px 0}
#phone.typing{top:calc(env(safe-area-inset-top,0px) + 6px);bottom:auto;height:min(400px,50vh)}#phone.typing textarea{height:150px}
#phone .grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}#phone .apps{grid-template-columns:repeat(3,1fr)}#phone .key{padding:10px 0;border:0;border-radius:14px;background:#ffffff1f;color:#fff;font:700 20px system-ui}#phone .wide{display:block;width:100%;color:#fff}
#phone .home{flex:none;width:110px;height:22px;margin:0 auto;border:0;background:linear-gradient(#fff,#fff) center/100% 5px no-repeat}
#cut{position:fixed;inset:0;z-index:2147483002;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#fff;font:900 30px system-ui;background:radial-gradient(circle,#ff9a3d,#3b0764 55%,#000);animation:cut 1.6s forwards}
@keyframes cut{0%{clip-path:circle(0)}35%,75%{clip-path:circle(150%)}100%{clip-path:circle(150%);opacity:0}}`}));
const title=make('h3'),body=make('div',{className:'body'}),list=make('div'),clock=make('b'),phone=make('div',{id:'phone'}),open=make('button',{id:'phbtn',type:'button',textContent:'📱',title:'Phone'});
phone.append(make('div',{className:'screen'},make('div',{className:'bar'},clock,make('span',{className:'island'}),make('span',{textContent:'5G ▮'})),title,body,
 make('button',{type:'button',className:'home',title:'Home / put away',onclick:()=>view=='home'?toggle(false):show('home')})));
for(const e of[phone,open])for(const t of['pointerdown','touchstart','keydown','keyup'])e.addEventListener(t,v=>v.stopPropagation());
document.body.append(open,phone);
let timer=0,shown='',picked='',last=[],view='home';
const btn=(textContent,onclick,className='key')=>make('button',{type:'button',textContent,onclick,className});
const field=(placeholder,go,extra)=>{const i=make('input',{placeholder,autocomplete:'off',enterKeyHint:'go',...extra});
 i.onfocus=()=>phone.classList.add('typing');i.onblur=()=>phone.classList.remove('typing');
 return make('form',{onsubmit:e=>{e.preventDefault();const v=i.value.trim();if(v)go(v,i)}},i)};
const web=u=>window.open(u,'_blank','noopener');
const APPS={
 who:['👥','Who’s On',()=>[list]],
 msg:['💬','Messages',()=>{const log=make('div');return[make('small',{textContent:'Shows above your head in the park or court'}),field('Message…',(v,i)=>{
  if(window.net?.ready())window.net.send({t:'chat',text:v});else window.onChat?.({you:true,text:v});log.append(make('div',{className:'p',textContent:v}));i.value=''}),log]}],
 web:['🌐','Web',()=>[field('Search the web',v=>web('https://duckduckgo.com/?q='+encodeURIComponent(v))),
  ...[['YouTube','https://m.youtube.com'],['Wikipedia','https://m.wikipedia.org'],['NBA','https://www.nba.com'],['Twitch','https://m.twitch.tv']].map(([n,u])=>btn(n,()=>web(u),'p wide'))]],
 notes:['📝','Notes',()=>{const t=make('textarea',{placeholder:'Type a note…'});try{t.value=localStorage.getItem('ghh-notes')||''}catch{}
  t.oninput=()=>{try{localStorage.setItem('ghh-notes',t.value)}catch{}};t.onfocus=()=>phone.classList.add('typing');t.onblur=()=>phone.classList.remove('typing');return[t]}],
 calc:['🧮','Calculator',()=>{const out=make('div',{className:'p',textContent:'0'});let q='';
  return[out,make('div',{className:'grid'},...'789/456*123-C0.+='.split('').map(k=>btn(k,()=>{
   if(k=='C')q='';else if(k=='='){try{q=String(+Function('return '+q)().toFixed(6))}catch{q=''}}else q+=k;out.textContent=q||'0'})))]}]};
function show(id){view=id;shown=picked='';title.textContent=APPS[id]?.[1]||'Apps';
 body.replaceChildren(...(APPS[id]?APPS[id][2]():[make('div',{className:'grid apps'},...Object.entries(APPS).map(([k,[icon,name]])=>make('button',{type:'button',className:'key',onclick:()=>show(k)},icon,make('small',{textContent:name}))))]));
 if(id=='who'){list.textContent='Loading…';ask()}}
const ask=()=>{if(view!='who')return;clock.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});window.net?.ready()?window.net.send({t:'who'}):window.net?.connect()};
function toggle(on){window.phoneOut=on;phone.classList.toggle('up',on);clearInterval(timer);if(!on){document.activeElement?.blur();return}show('home');clock.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});timer=setInterval(ask,1500)}
open.onclick=()=>toggle(!window.phoneOut);
// the phone in your character's hand
window.drawPhoneProp=(c,a)=>{const h=a.hands?.[0],w=a.arms?.[0]?.[2],e=a.head;if(!h||!w||!e)return;
 const unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)},u=unit(h.map((q,i)=>q-w[i])),to=e.map((q,i)=>q-h[i]),d=to[0]*u[0]+to[1]*u[1]+to[2]*u[2],n=unit(to.map((q,i)=>q-u[i]*d)),
 r=[u[1]*n[2]-u[2]*n[1],u[2]*n[0]-u[0]*n[2],u[0]*n[1]-u[1]*n[0]],m=[...r,...u,...n],at=k=>h.map((q,i)=>q+n[i]*k+u[i]*.01);
 obj.use({VP:c.VP,eye:c.eye,style:0});drawObj(cube,at(.022),[.072,.145,.012],6,m,[.02,.02,.03]);drawObj(cube,at(.029),[.063,.132,.003],7,m,[.45,.6,1])};
const world=drawWorld;drawWorld=(c,sh)=>{world(c,sh);if(window.phoneOut&&game.mode=='mypark')window.drawPhoneProp(c,{hands:me.J?.hands,arms:me.J?.arms,head:me.J?.head})};
function go(title,then){toggle(false);
 // leave any line or match first
 window.net.send({t:'unqueue'});window.net.send({t:'leave'});window.ghOnline=null;
 const cut=document.body.appendChild(make('div',{id:'cut',textContent:title}));setTimeout(then,700);setTimeout(()=>cut.remove(),1600)}
const pics=new Map();
function face(p,img){const o=p.you?{p:me.profile,character:me.character}:window.netInfo().others.get(p.id);if(!o)return;
 try{const url=window.faceShot(o.character.model,o.p);if(url&&img.src!=url)img.src=url}catch(e){console.error(e)}}
function draw(){list.replaceChildren(...last.map(p=>{
 const owner=last.find(o=>o.uid==p.mc),where=p.match?'In a match':p.mc?(p.mc==p.uid?'MyCourt':(owner?owner.name+'’s':'A')+' MyCourt'):p.park?'Park · '+(NAMES[p.park.map]||p.park.map):p.playing?'Practice Court':'Main Menu';
 let img=pics.get(p.uid);if(!img)pics.set(p.uid,img=make('img',{alt:''}));face(p,img);
 const card=make('div',{className:'p'},make('button',{type:'button',className:'row',onclick:()=>{picked=picked==p.uid?'':p.uid;draw()}},img,make('span',{},p.name+(p.you?' (you)':''),make('small',{textContent:where}))));
 if(picked==p.uid&&!p.you)card.append(p.park
  ?make('button',{type:'button',className:'join',textContent:'Join user · park',onclick:()=>go('Joining '+p.name+' at the park',()=>{const n=last.find(o=>o.id==p.id)?.park||p.park;window.parkGoto(n.map,n.x+1.2,n.z)})})
  :make('button',{type:'button',className:'join',textContent:'Join user · MyCourt',onclick:()=>go('Pulling up to '+p.name+'’s MyCourt',()=>window.myCourtVisit(p.mc||p.uid))}));
 return card}))}
window.onWho=players=>{last=players;const key=JSON.stringify(players.map(p=>[p.uid,p.name,p.match,p.mc,!!p.park,p.park?.map,p.playing]));
 if(key!=shown){shown=key;draw()}else for(const p of players){const img=pics.get(p.uid);if(img)face(p,img)}};
const before=window.onServer;window.onServer=d=>{before?.(d);if(d.t=='state')window.MUSIC.live(d.music)};
})();

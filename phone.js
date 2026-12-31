'use strict';
// Phone: who is in the game, where they are, join their park or MyCourt. Owner also manages songs here.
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
#phone .songs button{display:block;width:100%;margin:4px 0;padding:8px;border:0;border-radius:10px;background:#ffffff1f;color:#fff;font:600 12px system-ui}#phone input{max-width:100%}
#phone .home{flex:none;width:110px;height:22px;margin:0 auto;border:0;background:linear-gradient(#fff,#fff) center/100% 5px no-repeat}
#cut{position:fixed;inset:0;z-index:2147483002;display:flex;align-items:center;justify-content:center;text-align:center;padding:24px;color:#fff;font:900 30px system-ui;background:radial-gradient(circle,#ff9a3d,#3b0764 55%,#000);animation:cut 1.6s forwards}
@keyframes cut{0%{clip-path:circle(0)}35%,75%{clip-path:circle(150%)}100%{clip-path:circle(150%);opacity:0}}`}));
const list=make('div'),songs=make('div',{className:'songs'}),clock=make('b'),phone=make('div',{id:'phone'}),open=make('button',{id:'phbtn',type:'button',textContent:'📱',title:'Players'});
phone.append(make('div',{className:'screen'},make('div',{className:'bar'},clock,make('span',{className:'island'}),make('span',{textContent:'5G ▮'})),make('h3',{textContent:'Who’s On'}),make('div',{className:'body'},list,songs),
 make('button',{type:'button',className:'home',title:'Put phone away',onclick:()=>toggle(false)})));
for(const e of[phone,open])for(const t of['pointerdown','touchstart','keydown','keyup'])e.addEventListener(t,v=>v.stopPropagation());
document.body.append(open,phone);
let timer=0,shown='',picked='',last=[];
const ask=()=>{clock.textContent=new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'});window.net?.ready()?window.net.send({t:'who'}):window.net?.connect()};
function drawSongs(){let owner=false;try{owner=!!localStorage.getItem('ghh-admin')}catch{}
 songs.replaceChildren(...(owner?[make('h3',{textContent:'Songs (owner)'}),...window.MUSIC.controls(drawSongs)]:[]))}
function toggle(on){window.phoneOut=on;phone.classList.toggle('up',on);clearInterval(timer);if(!on)return;shown=picked='';list.textContent='Loading…';drawSongs();ask();timer=setInterval(ask,1500)}
open.onclick=()=>toggle(!window.phoneOut);
// the phone in your character's hand
window.drawPhoneProp=(c,a)=>{const h=a.hands?.[0];if(!h)return;const s=Math.sin(a.yaw),o=Math.cos(a.yaw),m=[o,0,-s,0,1,0,s,0,o];
 obj.use({VP:c.VP,eye:c.eye,style:0});drawObj(cube,[h[0],h[1]+.05,h[2]],[.085,.165,.018],6,m,[.02,.02,.03]);drawObj(cube,[h[0]-s*.011,h[1]+.05,h[2]-o*.011],[.072,.145,.004],7,m,[.45,.6,1])};
const world=drawWorld;drawWorld=(c,sh)=>{world(c,sh);if(window.phoneOut&&game.mode=='mypark')window.drawPhoneProp(c,{hands:me.J?.hands,yaw:me.yaw})};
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

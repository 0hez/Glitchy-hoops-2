'use strict';
// Controller extras: menu navigation, size-up and right-stick moves for non-mocap packages
(()=>{
const was=[];let cursor=false,at=null,held=0,flick=false;
const style=document.createElement('style');style.textContent='.padfocus{outline:4px solid #ffd23f!important;outline-offset:2px}';document.head.append(style);
const usable=()=>[...document.querySelectorAll('button,select')].filter(b=>{if(b.disabled)return false;const r=b.getBoundingClientRect();if(!r.width||!r.height)return false;
 const x=r.left+r.width/2,y=r.top+r.height/2;if(x<0||x>innerWidth||y<0||y>innerHeight){return !!b.closest('#sel,#spot,#pbody')}const t=document.elementFromPoint(x,y);return t===b||b.contains(t)});
function focus(b){at?.classList.remove('padfocus');at=b;if(b){b.classList.add('padfocus');b.scrollIntoView({block:'nearest',inline:'nearest'})}}
function move(dx,dy){const list=usable();if(!list.includes(at))return focus(list[0]);
 const mid=b=>{const r=b.getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},[x,y]=mid(at);let best=null,score=1e9;
 for(const b of list){const[u,v]=mid(b),along=(u-x)*dx+(v-y)*dy,side=Math.abs((u-x)*dy)+Math.abs((v-y)*dx),s=along+side*2;if(b!==at&&along>4&&s<score){best=b;score=s}}
 if(best)focus(best)}
function tick(now){requestAnimationFrame(tick);
 const g=[...(navigator.getGamepads?.()||[])].find(p=>p&&p.connected);if(!g)return;
 const down=i=>!!g.buttons[i]?.pressed,hit=i=>down(i)&&!was[i];
 const open=id=>{const e=document.getElementById(id);return e&&!e.hidden&&e.getClientRects().length>0};
 const menu=game.mode==='menu'||open('sel')||open('spot')||open('end')||!!document.querySelector('.k2,.box');
 if(hit(9))cursor=!cursor; // Options: use on-screen buttons during a game
 if(menu||cursor){
  const dx=(down(15)||g.axes[0]>.6)-(down(14)||g.axes[0]<-.6),dy=(down(13)||g.axes[1]>.6)-(down(12)||g.axes[1]<-.6);
  if((dx||dy)&&now>held){move(dx,dx?0:dy);held=now+220}else if(!dx&&!dy)held=0;
  if(hit(0)){if(at&&usable().includes(at)){at.click();cursor=false}else focus(usable()[0])}
  if(hit(1)){cursor=false;usable().find(b=>b.dataset.a==='back'||/^(back|close|stay here)/i.test(b.textContent.trim()))?.click()}
 }else{focus(null);
  if(hit(4))input.sizeUp=true;
  if(DATA.anims.dribbleStyle[me.profile.animations.dribbleStyle]?.pack!=='mc'){
   const x=g.axes[2],y=g.axes[3],r=Math.hypot(x,y);
   if(r>.6&&!flick){flick=true;input.queue=Math.abs(x)>Math.abs(y)?'cross':y<0?'hesi':window.padDown||'behind'}else if(r<.35)flick=false}}
 for(let i=0;i<g.buttons.length;i++)was[i]=down(i)}
requestAnimationFrame(tick);
// ---------- controller settings: swap action buttons and pick the right-stick-down move
const NAMES=['Cross ✕','Circle ○','Square □','Triangle △','L1','R1','L2','R2'],ACTIONS=[['Shoot / steal',2],['Dunk / block',3],['Sprint',7],['Size-up',4]];
let set={};try{set=JSON.parse(localStorage.getItem('ghh-pad'))||{}}catch{}
const apply=()=>{window.padDown=set.down||'';window.padMap=set.rs||{}},save=()=>{apply();try{localStorage.setItem('ghh-pad',JSON.stringify(set))}catch{}};apply();
const real=navigator.getGamepads?.bind(navigator);
if(real)navigator.getGamepads=()=>[...real()].map(p=>{if(!p||game.mode==='menu'||cursor)return p;const b=[...p.buttons];
 for(const[,i]of ACTIONS)if(set[i]!=null)b[i]=p.buttons[set[i]];return{connected:p.connected,axes:p.axes,buttons:b}});
const el_=(t,o)=>Object.assign(document.createElement(t),o);
const open_=el_('button',{textContent:'🎮 Controls'}),box=el_('div',{hidden:true});
open_.style.cssText='position:fixed;z-index:70;left:8px;top:calc(env(safe-area-inset-top,0px) + 8px);padding:8px 10px;border-radius:10px;border:0;background:#000b;color:#fff';
box.style.cssText='position:fixed;z-index:71;left:16px;right:16px;top:8%;max-height:80%;overflow:auto;padding:16px;border-radius:14px;background:#111;color:#fff;font:16px system-ui';
const row=(label,opts,value,pick)=>{const s=el_('select',{});for(const[v,n]of opts)s.append(el_('option',{value:v,textContent:n}));s.value=value;s.onchange=()=>{pick(s.value);save()};
 const l=el_('label',{textContent:label+' '});l.style.cssText='display:flex;justify-content:space-between;margin:10px 0';l.append(s);return l};
open_.onclick=()=>{box.replaceChildren(...ACTIONS.map(([n,i])=>row(n,NAMES.map((x,k)=>[k,x]),set[i]??i,v=>set[i]=+v)),
 row('Right stick down',[['','Default (crouch cross)'],['cross','Crossover'],['between','Between legs'],['behind','Behind back'],['hesi','Hesi']],set.down||'',v=>set.down=v),
 ...[['-2','Right stick up'],['4','Flick to off hand'],['0','Flick to ball hand']].map(([k,n])=>row(n,[['','2K default'],['cross','Crossover'],['between','Between legs'],['behind','Behind back'],['inout','In and out'],['spin','Spin'],['drop','Drop'],['snatch','Snatch back']],set.rs?.[k]||'',v=>(set.rs??={})[k]=v)),
 el_('button',{textContent:'Done',onclick:()=>box.hidden=true}));box.hidden=false};
document.body.append(open_,box);
setInterval(()=>{open_.hidden=game.mode!=='menu'},300);
})();
// NBA 2K style park camera: the right stick looks around while walking
(()=>{const read=navigator.getGamepads?.bind(navigator);if(!read)return;
// the dribble code must not see the right stick while you walk the park
navigator.getGamepads=()=>[...read()].map(p=>p&&game.mode==='mypark'?{connected:p.connected,buttons:p.buttons,axes:[p.axes[0],p.axes[1],0,0],look:[p.axes[2],p.axes[3]]}:p);
let last=0;const dead=v=>Math.abs(v)>.15?v:0;
requestAnimationFrame(function cam(now){requestAnimationFrame(cam);const dt=Math.min(.05,(now-last)/1000);last=now;
 const p=[...navigator.getGamepads()].find(q=>q&&q.look);if(!p)return;
 window.parkLook?.(-dead(p.look[0])*2.6*dt,dead(p.look[1])*1.3*dt)})})();

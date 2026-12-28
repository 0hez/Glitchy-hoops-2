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
 const menu=game.mode==='menu'||open('sel')||open('spot')||open('end');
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
   if(r>.6&&!flick){flick=true;input.queue=Math.abs(x)>Math.abs(y)?'cross':y<0?'hesi':'behind'}else if(r<.35)flick=false}}
 for(let i=0;i<g.buttons.length;i++)was[i]=down(i)}
requestAnimationFrame(tick);
})();

'use strict';
// 2K-STYLE GREEN EFFECTS: replaces the old rings and lines. Drawn over the court, pinned to your player and the ball.
(()=>{
const FX={flame:'🟢 Head Fire',ring:'❇️ Floor Shockwave',bolt:'✳️ Emerald Lightning',aura:'💚 Body Aura',ball:'🟩 Fireball',machine:'💲 Green Machine',smoke:'🌿 Green Smoke',crown:'🍀 Flame Crown',beam:'✅ Light Beam',inferno:'🐲 Inferno'};
for(const k in FX)DATA.anims.greenFx[k]={name:FX[k]}; // before the saved profile is checked
addEventListener('DOMContentLoaded',()=>{
let live=null,parts=[],last=performance.now(),view=null;
const LABEL={flame:['🟢','ON FIRE'],ring:['❇️','SPLASH'],bolt:['✳️','LIGHTNING'],aura:['💚','PURE'],ball:['🟩','HEAT CHECK'],machine:['💲','GREEN MACHINE'],smoke:['🌿','SMOOTH'],crown:['🍀','MONEY'],beam:['✅','PERFECT'],inferno:['🐲','UNSTOPPABLE']};
const show=present;present=(v,...r)=>{view=v;return show(v,...r)}; // keep this frame's camera
fx.burst=(kind,at)=>{if(kind==='none'||me.profile.animations.greenFx==='none')return;live={kind:me.profile.animations.greenFx,t:0,at:[...at]};parts=[]};
const spark=fx.spark.bind(fx);fx.spark=(p,v,c,...r)=>{if(!(c[1]>.9&&c[0]<.5))spark(p,v,c,...r)};
const old=drawMeter;
drawMeter=info=>{old(info);
 const now=performance.now(),dt=min(.05,(now-last)/1000);last=now;
 if(game.mode==='menu'||!me.J){live=null;parts=[];return}
 if((!live&&!parts.length)||!view)return;
 const head=view.project(me.J.head);if(!head||!live){live=null;return}
 live.t+=dt;const{kind:k,t}=live;if(t>1.6){live=null;return}
 const chest=view.project(me.J.chest),s=Math.max(12,chest?Math.hypot(head[0]-chest[0],head[1]-chest[1]):20);
 const[icon,word]=LABEL[k]||LABEL.flame,size=Math.round(Math.max(18,Math.min(30,s*.75))),a=Math.min(1,(1.6-t)/.3),pop=t<.18?.6+t/.18*.55:Math.max(1,1.15-(t-.18));
 // one label above the head; each style only changes how it moves
 const dy=k==='beam'?-t*s*.5:k==='ball'?-Math.abs(Math.sin(t*9))*s*.25*Math.max(0,1-t):0,dx=k==='bolt'&&t<.5?(random()-.5)*5:0;
 ctx.save();ctx.translate(head[0]+dx,head[1]-s*.95+dy);ctx.scale(pop,pop);ctx.globalAlpha=a;
 ctx.font=`900 ${size}px "Big Shoulders Display",system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';
 const text=icon+' '+word,w=ctx.measureText(text).width+size;
 ctx.fillStyle='rgba(0,20,6,.78)';ctx.strokeStyle='#00ff46';ctx.lineWidth=2.5;ctx.shadowColor='#00ff46';ctx.shadowBlur=10+6*Math.sin(t*14);
 ctx.beginPath();ctx.roundRect(-w/2,-size*.75,w,size*1.5,size*.35);ctx.fill();ctx.stroke();
 ctx.fillStyle='#00ff46';ctx.fillText(text,0,1);
 ctx.restore()};
});
})();

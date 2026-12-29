'use strict';
// PERFECT RELEASE EFFECTS: 3D particles high above the head, drawn through the game camera
(()=>{
const FX={halo:'Emerald Crown',burst:'Jade Supernova',twister:'Green Twister'};
for(const k in DATA.anims.greenFx)if(k!='none')delete DATA.anims.greenFx[k];
for(const k in FX)DATA.anims.greenFx[k]={name:FX[k]};
addEventListener('DOMContentLoaded',()=>{
let live=null,view=null,last=performance.now();
const show=present;present=(v,...r)=>{view=v;return show(v,...r)};
const pick=()=>FX[me.profile.animations.greenFx]?me.profile.animations.greenFx:'halo';
fx.burst=kind=>{if(kind!=='none'&&me.profile.animations.greenFx!=='none')live={kind:pick(),t:0}};
const old=drawMeter;
drawMeter=info=>{old(info);
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 if(game.mode==='menu')live=null;if(!live||!view||!me.J)return;
 live.t+=dt;const t=live.t,u=t/1.1;if(u>1){live=null;return}
 const h=me.J.head,pts=[],grow=Math.min(1,t*6);
 for(let i=0;i<48;i++){let x,y,z;
  if(live.kind=='halo'){const a=i/48*PI*2+t*5,spike=i%6?0:.16;x=cos(a)*.34*grow;z=sin(a)*.34*grow;y=.62+spike+.03*sin(a*3+t*9)}
  else if(live.kind=='burst'){const b=1-2*(i+.5)/48,q=sqrt(1-b*b),a=i*2.39996+t*2,r=.08+.6*(1-(1-u)**3);x=cos(a)*q*r;z=sin(a)*q*r;y=.8+b*r}
  else{const k=i/48,a=k*PI*7+t*9,r=(.08+.34*k)*grow;x=cos(a)*r;z=sin(a)*r;y=.35+k*.85}
  const p=view.project([h[0]+x,h[1]+y,h[2]+z]),q=view.project([h[0]+x,h[1]+y+.05,h[2]+z]);if(p&&q)pts.push([p[0],p[1],Math.hypot(p[0]-q[0],p[1]-q[1])])}
 ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*3);ctx.shadowColor='#1dff5a';ctx.shadowBlur=14;
 for(const[x,y,s]of pts){ctx.fillStyle='#19e65a';ctx.beginPath();ctx.moveTo(x,y-s*1.5);ctx.lineTo(x+s*.8,y);ctx.lineTo(x,y+s*1.5);ctx.lineTo(x-s*.8,y);ctx.fill();ctx.fillStyle='#d9ffe4';ctx.fillRect(x-s*.2,y-s*.6,s*.4,s*.8)}
 ctx.restore()};
});
})();

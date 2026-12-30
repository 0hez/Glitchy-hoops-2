'use strict';
// PERFECT RELEASE EFFECTS: 3D particles high above the head, drawn through the game camera
(()=>{
const FX={smoke:'Green Smoke'};
for(const k in DATA.anims.greenFx)if(k!='none')delete DATA.anims.greenFx[k];
DATA.anims.greenFx.smoke={name:FX.smoke};
addEventListener('DOMContentLoaded',()=>{
let live=null,view=null,last=performance.now();
const show=present;present=(v,...r)=>{view=v;return show(v,...r)};
fx.burst=kind=>{if(kind!=='none'&&me.profile.animations.greenFx!=='none')live={t:0}};
const puffs=Array.from({length:70},(_,i)=>{const r=n=>(Math.sin((i+1)*n)*43758.5453%1+1)%1;return[r(12.9)-.5,r(78.2)-.5,r(37.7),r(4.1)]});
window.greenLive=()=>!!live;
const old=drawMeter;
drawMeter=info=>{old(info);
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 if(game.mode==='menu')live=null;if(!live||!view||!me.J)return;
 live.t+=dt;const u=(live.t-.12)/.85;if(u>=1){live=null;return}if(u<0)return;
 const h=me.J.head,c=[h[0],h[1]+.75,h[2]],p=view.project(c),q=view.project([c[0],c[1]+1,c[2]]);if(!p||!q)return;
 const m=Math.hypot(p[0]-q[0],p[1]-q[1]),grow=.45+.55*Math.min(1,u*2.5),fade=Math.min(1,u*8)*Math.min(1,(1-u)*2.2);
 ctx.save();
 for(const[x,y,z,w]of puffs){const px=p[0]+x*.85*m*grow,py=p[1]+(y*.4*(1-Math.abs(x))-z*.12*u)*m*grow,r=(.025+.07*w*(1-Math.abs(x)))*m*grow,g=ctx.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,z>.7?'rgba(170,255,150,.75)':'rgba(60,190,60,.6)');g.addColorStop(1,'rgba(60,190,60,0)');ctx.globalAlpha=fade;ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.fill()}
 ctx.restore()};
});
})();

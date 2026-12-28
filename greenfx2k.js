'use strict';
// 3D PERFECT RELEASE EFFECTS: pre-rendered animations (greenfx_sprites.js) pinned above the head, beside the player or at the feet
(()=>{
const FX={ring:'Slime Splash'};
for(const k in FX)DATA.anims.greenFx[k]={name:FX[k]};
const IMG={};for(const k in GFX){IMG[k]=new Image();IMG[k].src=GFX[k]}
addEventListener('DOMContentLoaded',()=>{
let live=null,view=null,last=performance.now();
const show=present;present=(v,...r)=>{view=v;return show(v,...r)};
fx.burst=kind=>{if(kind!=='none'&&me.profile.animations.greenFx!=='none')live={kind:me.profile.animations.greenFx,t:0}};
const spark=fx.spark.bind(fx);fx.spark=(p,v,c,...r)=>{if(!(c[1]>.9&&c[0]<.5))spark(p,v,c,...r)};
const old=drawMeter;
drawMeter=info=>{old(info);
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 if(game.mode==='menu'){live=null;return}
 if(!live||!view||!me.J)return;
 live.t+=dt;const t=live.t;if(t>.85){live=null;return}
 const head=view.project(me.J.head),mid=view.project(me.J.chest),im=IMG.ring;if(!head||!mid||!im.complete||!im.width)return;
 const s=Math.max(12,Math.hypot(head[0]-mid[0],head[1]-mid[1])),w=s*1.7,n=im.width/im.height,i=Math.min(n-1,Math.floor(t/.85*n));
 ctx.save();ctx.globalAlpha=Math.min(1,(.85-t)/.25);ctx.shadowColor='#1dff3a';ctx.shadowBlur=10;
 ctx.drawImage(im,i*im.height,0,im.height,im.height,head[0]-w/2,head[1]-s*.55-w*.77,w,w);ctx.restore()};
});
})();

'use strict';
// 3D PERFECT RELEASE EFFECTS: pre-rendered animations (greenfx_sprites.js) pinned above the head, beside the player or at the feet
(()=>{
const FX={flame:'Green Fire',ring:'Slime Splash',bolt:'Half Moon',aura:'Radioactive',ball:'Treasure Chest',machine:'Grass Block',smoke:'Side Flame',crown:'Side Arc',beam:'Foot Arc',inferno:'Half Moon + Splash'};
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
 live.t+=dt;const{kind,t}=live;if(t>1.6){live=null;return}
 const head=view.project(me.J.head),mid=view.project(me.J.chest),foot=view.project([me.x,0,me.z]);if(!head||!mid||!foot)return;
 const s=Math.max(12,Math.hypot(head[0]-mid[0],head[1]-mid[1])),pop=1-Math.exp(-t*11)*Math.cos(t*16),bob=Math.sin(t*6)*s*.08;
 // key, centre x, anchor y, width, height, anchor (0 top .. 1 bottom), frame
 const draw=(k,x,y,w,h,ay=.5,f=(t*20)%24)=>{const im=IMG[k];if(!im.complete||!im.width)return;
  ctx.save();ctx.translate(x,y);ctx.scale(pop,pop);ctx.globalAlpha=Math.min(1,(1.6-t)/.35);ctx.shadowColor='#1dff3a';ctx.shadowBlur=22;ctx.imageSmoothingQuality='high';
  // blend neighbouring frames so the motion is fluid
  const i=Math.floor(f),m=f-i,a=ctx.globalAlpha,n=im.width/im.height;
  for(const[j,o]of[[i,1],[Math.min(n-1,i+1),m]]){ctx.globalAlpha=a*o;ctx.drawImage(im,j*im.height,0,im.height,im.height,-w/2,-h*ay,w,h)}
  ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*.22;ctx.drawImage(im,i*im.height,0,im.height,im.height,-w/2,-h*ay,w,h);ctx.restore()};
 const once=Math.min(23,t*22),up=head[1]-s*1.6+bob;
 if(kind==='flame')draw('flame',head[0],head[1]-s*.45,s*3.2,s*2.8,.93);
 if(kind==='bolt'||kind==='inferno')draw('bolt',head[0]-s*1.3,head[1]-s*1.1+bob,s*2.8,s*2.8);
 if(kind==='aura'||kind==='ball'||kind==='machine')draw(kind,head[0],up,s*2.3,s*2.3);
 if(kind==='ring'||kind==='inferno')draw('ring',foot[0],foot[1],s*4.6,s*4.6,.77,once);
 if(kind==='smoke')draw('smoke',mid[0]+s*1.6,foot[1]-s*.6,s*4,s*5.6,.93);
 if(kind==='crown')draw('crown',mid[0]-s*.5,mid[1],s*4,s*4,.5,once);
 if(kind==='beam')draw('beam',foot[0],foot[1],s*4,s*4,.66,once)};
});
})();

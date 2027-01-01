'use strict';
// PERFECT RELEASE EFFECTS: 3D particles high above the head, drawn through the game camera
(()=>{
const FX={smoke:'Green Smoke'};
for(const k in DATA.anims.greenFx)if(k!='none')delete DATA.anims.greenFx[k];
DATA.anims.greenFx.smoke={name:FX.smoke};
// ten more: same spot above the head, same timing, all green. Each draws around 0,0 in "meters".
const G='#35ff6a',L='#c8ffd2',D='#0fae3c',TAU=Math.PI*2,R=i=>(Math.sin((i+1)*91.7)*43758.5453%1+1)%1;
const path=(c,pts,col,w,fill)=>{c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](p[0],p[1]));if(fill){c.closePath();c.fillStyle=col;c.fill()}else{c.strokeStyle=col;c.lineWidth=w;c.stroke()}};
const dot=(c,x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()},pol=(a,r)=>[Math.cos(a)*r,Math.sin(a)*r];
const each=(n,f)=>{for(let i=0;i<n;i++)f(i,i/n*TAU)};
const NEW={
 shock:['Shockwave',(c,u)=>each(3,i=>{const v=u*1.5-i*.22;if(v<0||v>1)return;c.strokeStyle=i?G:L;c.lineWidth=.05*(1-v);c.beginPath();c.ellipse(0,0,.6*v,.24*v,0,0,TAU);c.stroke()})],
 star:['Starburst',(c,u)=>{each(12,(i,a)=>path(c,[pol(a,.1+u*.25),pol(a,.2+u*(i%2?.45:.3))],i%2?G:L,.03*(1-u)));path(c,Array.from({length:10},(_,i)=>pol(i*TAU/10-Math.PI/2,i%2?.06:.16)),G,0,true)}],
 fire:['Green Fire',(c,u,t)=>each(9,i=>{const x=(i-4)*.07,h=(.38-Math.abs(i-4)*.05)*(1+.3*Math.sin(t*18+i*2));path(c,[[x-.07,.12],[x+Math.sin(t*12+i)*.05,.12-h],[x+.07,.12]],i%2?G:D,0,true);dot(c,x,.07,.04,L)})],
 bolt:['Lightning',(c,u,t)=>each(6,(i,a)=>{const s=Math.floor(t*14)+i*7;path(c,[0,1,2,3,4].map(j=>pol(a+(j?R(s+j)-.5:0)*.6,j*.11*(.5+u*.6))),i%2?G:L,.022)})],
 vortex:['Vortex',(c,u,t)=>each(3,(i,a)=>path(c,Array.from({length:24},(_,j)=>{const q=pol(a+j*.27+t*9,j*.019);return[q[0],q[1]*.55]}),i?G:L,.028))],
 shards:['Emerald Shards',(c,u)=>each(16,(i,a)=>{const r=.08+u*(.3+.25*R(i)),[x,y]=pol(a,r),y2=y*.6+u*u*.25,s=.06*(1-u*.5);path(c,[[x,y2-s],[x+s*.5,y2],[x,y2+s],[x-s*.5,y2]],i%3?G:L,0,true)})],
 bubbles:['Bubbles',(c,u)=>each(18,i=>{const x=(R(i)-.5)*.8,y=.15-u*(.25+.5*R(i+30)),r=.025+.05*R(i+60);c.strokeStyle=G;c.lineWidth=.014;c.beginPath();c.arc(x,y,r,0,TAU);c.stroke();dot(c,x-r*.35,y-r*.35,r*.22,L)})],
 crown:['Green Crown',(c,u)=>{const y=-.1*Math.min(1,u*3);path(c,[[-.3,y+.12],[-.34,y-.14],[-.15,y],[0,y-.24],[.15,y],[.34,y-.14],[.3,y+.12]],G,0,true);[[-.34,-.17],[0,-.28],[.34,-.17]].forEach(p=>dot(c,p[0],y+p[1],.04,L))}],
 atom:['Atom',(c,u,t)=>{each(3,i=>{const tilt=i*Math.PI/3;c.strokeStyle=D;c.lineWidth=.018;c.beginPath();c.ellipse(0,0,.42,.14,tilt,0,TAU);c.stroke();const a=t*11+i*2,x=Math.cos(a)*.42,y=Math.sin(a)*.14;dot(c,x*Math.cos(tilt)-y*Math.sin(tilt),x*Math.sin(tilt)+y*Math.cos(tilt),.045,L)});dot(c,0,0,.07,G)}],
 works:['Fireworks',(c,u)=>[[-.28,.05,0],[.28,-.02,.2],[0,-.2,.4]].forEach(([x,y,d],k)=>{const v=(u-d)/.55;if(v<0||v>1)return;each(14,(i,a)=>{const q=pol(a,.28*Math.sqrt(v));dot(c,x+q[0],y+q[1]+v*v*.1,.025*(1-v),(i+k)%3?G:L)})})]};
for(const id in NEW)DATA.anims.greenFx[id]={name:NEW[id][0]};
addEventListener('DOMContentLoaded',()=>{
let live=null,view=null,last=performance.now();
const show=present;present=(v,...r)=>{view=v;return show(v,...r)};
fx.burst=kind=>{if(kind!=='none'&&me.profile.animations.greenFx!=='none')live={t:0,kind}};
const puffs=Array.from({length:70},(_,i)=>{const r=n=>(Math.sin((i+1)*n)*43758.5453%1+1)%1;return[r(12.9)-.5,r(78.2)-.5,r(37.7),r(4.1)]});
window.greenLive=()=>!!live;
const old=drawMeter;
drawMeter=info=>{const show=game.mode==='menu'&&$('pick')&&window.pvShow;
 if(show=='meter'&&view&&me.J){const q=performance.now()%1600/1300;info={at:view.project(me.J.chest),u:Math.min(1,q),window:.14,result:q>=1?'green':null,style:me.profile.animations.meter}}
 old(info);
 const now=performance.now(),dt=Math.min(.05,(now-last)/1000);last=now;
 if(game.mode==='menu'){const k=me.profile.animations.greenFx;if(show!='greenFx'||k=='none')live=null;else if(!live||live.kind!=k)live={t:0,kind:k}}if(!live||!view||!me.J)return;
 live.t+=dt;const u=(live.t-.12)/.85;if(u>=1){live=null;return}if(u<0)return;
 const h=me.J.head,c=[h[0],h[1]+(game.mode==='menu'?.5:.75),h[2]],p=view.project(c),q=view.project([c[0],c[1]+1,c[2]]);if(!p||!q)return;
 const m=Math.hypot(p[0]-q[0],p[1]-q[1]),grow=.45+.55*Math.min(1,u*2.5),fade=Math.min(1,u*8)*Math.min(1,(1-u)*2.2);
 ctx.save();
 if(NEW[live.kind]){ctx.translate(p[0],p[1]);ctx.scale(m*grow,m*grow);ctx.globalAlpha=fade;ctx.lineCap='round';ctx.shadowColor=G;ctx.shadowBlur=12;NEW[live.kind][1](ctx,u,live.t);ctx.restore();return}
 for(const[x,y,z,w]of puffs){const px=p[0]+x*.85*m*grow,py=p[1]+(y*.4*(1-Math.abs(x))-z*.12*u)*m*grow,r=(.025+.07*w*(1-Math.abs(x)))*m*grow,g=ctx.createRadialGradient(px,py,0,px,py,r);
  g.addColorStop(0,z>.7?'rgba(170,255,150,.75)':'rgba(60,190,60,.6)');g.addColorStop(1,'rgba(60,190,60,0)');ctx.globalAlpha=fade;ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,r,0,7);ctx.fill()}
 ctx.restore()};
});
})();

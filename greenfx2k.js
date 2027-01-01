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
 wings:['Angel Wings',(c,u,t)=>{for(const s of[-1,1])each(6,i=>{const f=Math.sin(t*14)*.06;path(c,[[s*.05,.05],[s*(.2+i*.07),-.2+i*.06-f],[s*(.14+i*.05),.01+i*.035]],i%2?G:L,0,true)})}],
 lotus:['Lotus Bloom',(c,u)=>{const o=Math.min(1,u*2.2);each(7,i=>{const a=-Math.PI/2+(i-3)*.42*o,tip=pol(a,.4),l=pol(a-.28,.2),r=pol(a+.28,.2);path(c,[[0,.1],[l[0],l[1]+.1],[tip[0],tip[1]+.1],[r[0],r[1]+.1]],i%2?D:G,0,true)});dot(c,0,.08,.05,L)}],
 hex:['Hex Shield',(c,u)=>[[0,0],[-.2,-.115],[.2,-.115],[-.2,.115],[.2,.115],[0,-.23],[0,.23]].forEach((p,i)=>{if(u<i*.05)return;path(c,Array.from({length:7},(_,k)=>{const q=pol(k*TAU/6,.12);return[p[0]+q[0],p[1]+q[1]]}),i?G:L,.022)})],
 wave:['Sound Wave',(c,u,t)=>each(15,i=>{const x=(i-7)*.055,h=.03+.22*Math.abs(Math.sin(t*15+i*1.7))*(1-Math.abs(i-7)/9);path(c,[[x,-h],[x,h]],i%3?G:L,.032)})],
 serpent:['Green Dragon',(c,u,t)=>{const at=j=>{const a=t*8-j*.22;return[Math.cos(a)*.38,Math.sin(a*2)*.14]};for(let j=22;j>=0;j--){const q=at(j);dot(c,q[0],q[1],.055*(1-j/28),j%3?G:D)}const h=at(0);dot(c,h[0],h[1],.028,L)}],
 comets:['Twin Comets',(c,u,t)=>[0,Math.PI].forEach(o=>each(12,j=>{const a=t*10+o-j*.13;dot(c,Math.cos(a)*.36,Math.sin(a)*.18,.055*(1-j/12),j<2?L:G)}))],
 pixels:['8-Bit Burst',(c,u)=>each(24,(i,a)=>{const r=Math.round((.08+u*.4*(.5+R(i)))/.05)*.05,q=pol(a,r);c.fillStyle=i%3?G:L;c.fillRect(q[0]-.025,q[1]*.6-.025,.05,.05)})],
 check:['Green Check',(c,u)=>{const o=1+Math.max(0,.25-u)*3;c.strokeStyle=G;c.lineWidth=.05;c.beginPath();c.arc(0,0,.24*o,0,TAU);c.stroke();path(c,[[-.12*o,0],[-.03*o,.1*o],[.14*o,-.1*o]],L,.065)}],
 cash:['Money Rain',(c,u,t)=>each(12,i=>{const x=(R(i)-.5)*.8,y=-.3+((u*1.4+R(i+9))%1)*.5;c.save();c.translate(x,y);c.rotate(Math.sin(t*7+i)*.6);c.fillStyle=G;c.fillRect(-.065,-.035,.13,.07);dot(c,0,0,.022,L);c.restore()})],
 clover:['Lucky Clover',(c,u)=>{c.rotate(u*4);each(4,(i,a)=>{const q=pol(a,.14);for(const s of[-.5,.5]){const p=pol(a+s,.2);dot(c,p[0],p[1],.085,G)}dot(c,q[0],q[1],.08,D)});dot(c,0,0,.05,L)}]};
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

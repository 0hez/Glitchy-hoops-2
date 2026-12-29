'use strict';
// PERFECT RELEASE EFFECTS: 3D particles high above the head, drawn through the game camera
(()=>{
const FX={halo:'Emerald Crown',burst:'Jade Supernova',twister:'Green Twister',flame:'Green Flames',stars:'3D Stars',rings:'Orbit Rings',rain:'Money Rain',helix:'Double Helix',firework:'Firework',heart:'Green Heart',wings:'Jade Wings',cube:'Spinning Cube',bolt:'Lightning'};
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
  else if(live.kind!='twister'){const k=i/48,a=k*PI*2,f=(k*7+t*1.6)%1,e=1-(1-u)**3;
   [x,y,z]={flame:()=>[cos(i*2.4)*.22*(1-f),.35+f*.8,sin(i*2.4)*.22*(1-f)],stars:()=>[cos(a*6+t*3)*.5,.6+.25*sin(i*1.7+t*4),sin(a*6+t*3)*.5],
   rings:()=>{const q=a*3+t*6,m=i%3*PI/3;return[cos(q)*.45*cos(m),.75+sin(q)*.45,cos(q)*.45*sin(m)]},rain:()=>[cos(i*2.4)*.5,1.5-f,sin(i*2.4)*.5],
   helix:()=>[cos(k*12+t*6+i%2*PI)*.3,.3+k,sin(k*12+t*6+i%2*PI)*.3],firework:()=>[cos(i*2.4)*e*(.3+i%4*.15),.9+sin(i*1.3)*e*.6-u*u*.4,sin(i*2.4)*e*(.3+i%4*.15)],
   heart:()=>[.03*16*sin(a)**3*grow,.8+.03*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))*grow,0],wings:()=>{const s=i%2?1:-1;return[s*(.15+k*.8),.3+sin(k*PI)*.5+.2*k*sin(t*12),-(i%3)*.05]},
   cube:()=>{const c=[0,1,2].map(j=>j==i%3?(i%12)/6-1:(i>>(j+2)&1)*2-1),q=t*3;return[(c[0]*cos(q)-c[2]*sin(q))*.3,.85+c[1]*.3,(c[0]*sin(q)+c[2]*cos(q))*.3]},
   bolt:()=>[(i%12<6?i%6:6-i%6)*.05+(i/12|0)*.25-.4,1.5-(i%12)*.09,0]}[live.kind]()}
  else{const k=i/48,a=k*PI*7+t*9,r=(.08+.34*k)*grow;x=cos(a)*r;z=sin(a)*r;y=.35+k*.85}
  const p=view.project([h[0]+x,h[1]+y,h[2]+z]),q=view.project([h[0]+x,h[1]+y+.05,h[2]+z]);if(p&&q)pts.push([p[0],p[1],Math.hypot(p[0]-q[0],p[1]-q[1])])}
 ctx.save();ctx.globalAlpha=Math.min(1,(1-u)*3);ctx.shadowColor='#1dff5a';ctx.shadowBlur=14;
 for(const[x,y,s]of pts){if(live.kind=='stars'){ctx.fillStyle='#4dff88';ctx.beginPath();for(let j=0;j<10;j++){const a=j*PI/5+live.t*4,r=s*(j%2?1:2.4);ctx.lineTo(x+cos(a)*r,y+sin(a)*r)}ctx.fill();continue}
  if(live.kind=='flame'){ctx.fillStyle='#19e65a';ctx.beginPath();ctx.moveTo(x,y-s*4);ctx.quadraticCurveTo(x+s*2,y,x,y+s);ctx.quadraticCurveTo(x-s*2,y,x,y-s*4);ctx.fill();continue}
  if(live.kind=='rain'){ctx.fillStyle='#19e65a';ctx.font=`900 ${s*4}px system-ui`;ctx.fillText('$',x,y);continue}ctx.fillStyle='#19e65a';ctx.beginPath();ctx.moveTo(x,y-s*1.5);ctx.lineTo(x+s*.8,y);ctx.lineTo(x,y+s*1.5);ctx.lineTo(x-s*.8,y);ctx.fill();ctx.fillStyle='#d9ffe4';ctx.fillRect(x-s*.2,y-s*.6,s*.4,s*.8)}
 ctx.restore()};
});
})();

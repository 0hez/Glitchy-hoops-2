'use strict';
// Three switchable MyCOURTs, built for this game's WebGL2 renderer (textured triangles, canvas textures)
(()=>{
const NAMES=['Cosmic Arena','Grocery Store','Penthouse Loft'],KEY='ghh-court';
let seed=1;const rnd=(a=0,b=1)=>a+(seed=seed*16807%2147483647)/2147483647*(b-a);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const fill=(g,c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const glow=(g,x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'transparent');fill(g,q,x-r,y-r,2*r,2*r)};
const grad=(g,h,stops,w)=>{const q=g.createLinearGradient(0,0,0,h);stops.forEach((c,i)=>q.addColorStop(i/(stops.length-1),c));fill(g,q,0,0,w,h)};
// floor: x -9..9, z -8..12
const floor=i=>cv(900,1000,(g,W,H)=>{const X=x=>(x+9)*50,Z=z=>(z+8)*50;
 const key=()=>fill(g,['#1a2470','#d98a6c88','#b91c1c'][i],X(-2.45),Z(-7.15),245,Z(-1.65)-Z(-7.15));
 if(i==0){fill(g,'#0c1838',0,0,W,H);for(let n=0;n<70;n++)glow(g,X(rnd(-6,6)),Z(rnd(-6,6)),rnd(40,170),['#1d63ff55','#6b21a866','#c026d344'][n%3]);for(let n=0;n<500;n++)fill(g,'#cfe0ff',rnd(0,W),rnd(0,H),2,2)}
 else if(i==1){for(let y=0;y<H;y+=28)for(let x=0;x<W;x+=28){fill(g,(x+y)/28%2?'#d5dbe2':'#c3cad2',x,y,27,27);fill(g,'#eef2f5',x,y,27,2)}}
 if(i==2){for(let x=0;x<W;x+=18)for(let y=-rnd(0,200);y<H;){const l=rnd(90,220);fill(g,`hsl(32,${rnd(45,55)}%,${rnd(42,52)}%)`,x,y,17,l-1);y+=l}}
 key();g.strokeStyle=['#0a0a0a','#e04f33','#f8fafc'][i];g.lineWidth=6;
 g.strokeRect(X(-7.6),Z(-7.15),760,Z(11)-Z(-7.15));g.strokeRect(X(-2.45),Z(-7.15),245,Z(-1.65)-Z(-7.15));
 const arc=(z,r,a,b)=>{g.beginPath();g.arc(X(0),Z(z),r*50,a,b);g.stroke()};arc(-1.65,1.8,0,7);arc(-5.9,6.6,0,Math.PI);arc(11,1.8,Math.PI,7);
 for(const s of[-6.6,6.6]){g.beginPath();g.moveTo(X(s),Z(-7.15));g.lineTo(X(s),Z(-5.9));g.stroke()}});
const space=()=>cv(2048,768,(g,W,H)=>{grad(g,H,['#04081f','#0b2a8c','#2a63d8'],W);for(let n=0;n<130;n++)glow(g,W/2+rnd(-500,500),H*.7+rnd(-200,120),rnd(20,150),['#9ec5ff33','#6b21a833','#ffffff22'][n%3]);
 for(let n=0;n<2200;n++)fill(g,'#fff',rnd(0,W),rnd(0,H),rnd(1,3),rnd(1,3));
 for(const[x,y,r]of[[440,610,230],[1620,600,250],[700,330,45]]){glow(g,x,y,r*1.25,'#7dd3fccc');const q=g.createRadialGradient(x-r*.5,y-r*.5,r*.1,x,y,r);q.addColorStop(0,'#e0f2fe');q.addColorStop(.5,'#38bdf8');q.addColorStop(1,'#071a4a');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill();for(let n=0;n<40;n++)glow(g,x+rnd(-r,r)*.7,y+rnd(-r,r)*.7,rnd(5,r/6),'#0b2a6b66')}});
const beach=()=>cv(2048,768,(g,W,H)=>{grad(g,H,['#3f7fd6','#5a9be6','#bfe0fb'],W);for(let n=0;n<260;n++){const cx=[500,1050,1600][n%3];glow(g,cx+rnd(-180,180),H*.66+rnd(-40,35),rnd(20,60),'#ffffffaa')}
 fill(g,'#1e5aa8',0,H*.76,W,H*.24);for(let n=0;n<500;n++)fill(g,'#ffffff44',rnd(0,W),rnd(H*.77,H),rnd(10,60),2)});
const teal=()=>cv(1024,512,(g,W,H)=>{grad(g,H,['#2f5f6b','#4b8594','#79b6c2'],W);g.strokeStyle='#14181c';g.lineWidth=7;for(let n=0;n<34;n++){g.beginPath();g.moveTo(rnd(0,W),0);g.lineTo(rnd(0,W),H);g.stroke()}g.strokeRect(0,0,W,H)});
const amber=()=>cv(360,220,(g,W,H)=>{fill(g,'#d97742',0,0,W,H);g.font='900 italic 170px sans-serif';g.textAlign='center';g.fillStyle='#ffffff30';g.fillText('2K',180,170);g.strokeStyle='#fff';g.lineWidth=10;g.strokeRect(4,4,352,212);g.strokeRect(128,100,104,76)});
// black lettering behind the hoop; the pale edge keeps it readable on the night backdrop
const word=()=>cv(1024,256,(g,W,H)=>{g.font='900 190px system-ui';g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.strokeStyle='#dbe7ff';g.lineWidth=16;g.strokeText('MYCOURT',W/2,H/2,980);g.fillStyle='#050505';g.fillText('MYCOURT',W/2,H/2,980)});
class MyCourtManager{
 constructor(){let i=0;try{i=+localStorage.getItem(KEY)||0}catch{}this.idx=((i%3)+3)%3;this.built=-1;this.batches=[];this.solid={};this.ui()}
 boxes(){return[]}
 next(){this.idx=(this.idx+1)%3;try{localStorage.setItem(KEY,this.idx)}catch{}
  this.toast.textContent='MyCOURT: '+NAMES[this.idx];this.toast.style.opacity=1;clearTimeout(this.tm);this.tm=setTimeout(()=>this.toast.style.opacity=0,1500)}
 ui(){const css='position:fixed;z-index:31;color:#fff;font:600 13px system-ui;border:1px solid #fff5;border-radius:20px;background:#ffffff22;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);padding:7px 13px;';
  const b=el('button',{type:'button',textContent:'▦ Layout',style:css+'right:10px;top:calc(env(safe-area-inset-top,0px) + 62px)',onclick:()=>this.next()});
  this.toast=el('div',{style:css+'left:50%;top:22%;translate:-50% 0;opacity:0;transition:opacity .3s;pointer-events:none;white-space:nowrap'});document.body.append(b,this.toast);
  setInterval(()=>b.hidden=!document.body.classList.contains('mycourt'),200);b.hidden=true}
 // geometry: everything that shares a texture is merged into one draw call
 quad(t,p,lit=1,group='world'){const k=group+'|'+lit;let m=this.map.get(t);if(!m)this.map.set(t,m={});const b=m[k]||(m[k]={t,lit,group,d:[]});
  const u=[[0,0],[1,0],[1,1],[0,1]];for(const i of[0,1,2,0,2,3])b.d.push(...p[i],...u[i])}
 col(c){return this.solid[c]||(this.solid[c]=cv(4,4,g=>fill(g,c,0,0,4,4)))}
 wall(t,x0,x1,y0,y1,z,lit=1,g){this.quad(t,[[x0,y1,z],[x1,y1,z],[x1,y0,z],[x0,y0,z]],lit,g)}
 box(c,x,y,z,w,h,d,lit=1){const t=this.col(c),a=x-w/2,A=x+w/2,b=y-h/2,B=y+h/2,e=z-d/2,E=z+d/2;
  for(const f of[[[a,B,E],[A,B,E],[A,b,E],[a,b,E]],[[A,B,e],[a,B,e],[a,b,e],[A,b,e]],[[a,B,e],[a,B,E],[a,b,E],[a,b,e]],[[A,B,E],[A,B,e],[A,b,e],[A,b,E]],[[a,B,e],[A,B,e],[A,B,E],[a,B,E]]])this.quad(t,f,lit)}
 flat(t,x0,x1,z0,z1,y,g){this.quad(t,[[x0,y,z0],[x1,y,z0],[x1,y,z1],[x0,y,z1]],1,g)}
 // backdrop wraps behind the hoop and down both sides
 sky(c){const at=(i,y)=>{const a=-2.2+4.4*i/24;return[Math.sin(a)*34,y,6-Math.cos(a)*34]};
  for(let i=0;i<24;i++){const p=[at(i,20),at(i+1,20),at(i+1,-3),at(i,-3)],k=this.map,n=this.batches;this.quad(c,p,0);
   const d=this.map.get(c)['world|0'].d,s=d.length-30;[0,1,2,0,2,3].forEach((v,j)=>d[s+j*5+3]=(i+(v==1||v==2))/24)}}
 hoopSide(s){const x=s*12.3;this.box('#dff3ff',x,3.4,2,.08,1.1,1.8);this.box('#111316',x+s*.35,3.4,2,.6,.12,.12);this.box('#111316',x+s*.6,5,2,.1,3.4,.1);
  for(let i=0;i<10;i++){const a=i*.628;this.box('#e8531f',x-s*.35+Math.cos(a)*.23,3.05,2+Math.sin(a)*.23,.1,.04,.1,0)}}
 court0(){this.sky(space());this.flat(this.col('#0a1230'),-13,13,-9.7,22,-.004,'floor');for(let x=-13;x<=13;x+=2.6)this.box('#090d16',x,5,-9.6,.09,10,.09);for(let y=1;y<10;y+=2.2)this.box('#090d16',0,y,-9.6,26,.08,.08);
  for(const s of[-1,1]){for(let z=-9.6;z<15;z+=2.6)this.box('#090d16',s*13,5,z,.09,10,.09);for(let y=1;y<10;y+=2.2)this.box('#090d16',s*13,y,3,.08,.08,26);
   for(const z of[-9.3,7])this.box('#1f1c1a',s*(z<0?6.5:13),5,z,.9,10,.7);this.hoopSide(s);this.box('#0c0c10',s*5,.35,-8.7,3.6,.22,.6)}
  for(const s of[-.4,.4])this.box('#111316',s,6.5,-6.6,.08,5,.08)}
 court1(){ // indoor grocery: keep the court at the same place as the other MyCOURTs
  const tile=cv(256,256,(g,W,H)=>{for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=32){fill(g,(x+y)/32%2?'#d9dde3':'#c5ccd4',x,y,31,31);fill(g,'#eef1f4',x,y,31,2)}});
  const goods=cv(256,256,(g,W,H)=>{fill(g,'#f4f1ea',0,0,W,H);const cols=['#d62828','#f4a261','#2a9d8f','#264653','#e9c46a','#1d3557','#ffffff','#6a994e'];
   for(let y=8;y<H;y+=28)for(let x=6;x<W;x+=22){fill(g,cols[(x+y)%cols.length],x,y,18,22);fill(g,'#ffffff55',x+2,y+2,6,4)}});
  const frost=cv(128,128,(g,W,H)=>{grad(g,H,['#d7f3ff','#8ecae6','#4d7ea8'],W);g.strokeStyle='#ffffffaa';g.lineWidth=3;g.strokeRect(4,4,120,120)});
  this.flat(tile,-16,16,-12,18,-.02,'floor');
  this.flat(this.col('#f7f4ee'),-16,16,-12,18,8.6);
  this.wall(this.col('#f3efe6'),-16,16,0,8.6,-12.05);
  this.wall(this.col('#efeae0'),-16,16,0,8.6,18.05);
  for(const s of[-1,1])this.box('#f6f2ea',s*16,4.3,3,.3,8.6,30.2);
  // fluorescent strips
  for(const z of[-8,-3,2,7,12])for(const x of[-8,0,8]){this.box('#f4fbff',x,8.35,z,3.4,.08,.28,0);this.box('#dfe7ee',x,8.48,z,3.6,.06,.36)}
  // hanging aisle signs
  const sign=(text,x,y,z,w=2.4)=>{const t=cv(256,64,(g,W,H)=>{fill(g,'#0b6b3a',0,0,W,H);g.fillStyle='#fff';g.font='900 28px sans-serif';g.textAlign='center';g.fillText(text,W/2,42)});this.wall(t,x-w/2,x+w/2,y,y+.42,z,0)};
  sign('PRODUCE',-11.2,3.6,-11.7);sign('DAIRY',11.2,3.6,-11.7);sign('CHECKOUT',0,3.8,17.6,3.2);sign('FROZEN',-11.4,3.5,8);
  // back wall freezers and stock
  for(let i=0;i<6;i++){const x=-12.5+i*5;this.box('#9aa3ad',x,1.35,-11.55,4.4,2.7,.7);this.wall(frost,x-2,x+2,.25,2.45,-11.18,0);this.box('#e8eef2',x,2.78,-11.5,4.4,.12,.62)}
  // side aisles: gondola shelves stocked with products, kept off the court
  const aisle=(x,z0,z1)=>{const z=(z0+z1)/2,d=z1-z0;this.box('#b7bec6',x,1.35,z,.7,2.7,d);
   for(let y=.35;y<2.6;y+=.55)this.box('#d5dbe1',x,y,z,.78,.06,d);
   for(let zz=z0+.35;zz<z1-.2;zz+=.42)for(let y=.42;y<2.5;y+=.55)this.box(['#c1121f','#f77f00','#2a9d8f','#1d3557','#f1faee','#e9c46a'][(zz*10+y*7|0)%6],x+(x>0?-.48:.48),y+.22,zz,.16,.28,.28)};
  aisle(-12.4,-10.6,6.5);aisle(12.4,-10.6,6.5);aisle(-12.4,8.2,15.4);aisle(12.4,8.2,15.4);
  // endcaps
  for(const s of[-1,1]){this.box('#cfd6dd',s*10.6,1.1,-10.3,1.6,2.2,.7);this.wall(goods,s*10.6-.7,s*10.6+.7,.2,2,-9.92)}
  // checkout lanes near the entrance, clear of the baseline
  for(let i=0;i<3;i++){const x=-4.2+i*4.2;this.box('#2b2d33',x,.55,15.4,2.4,1.1,1.5);this.box('#111318',x,.95,14.7,2.2,.12,.7);this.box('#8d99ae',x+.7,1.25,15.7,.5,.4,.4,0);
   this.box('#1b4332',x,1.7,16.15,1.1,.5,.08,0);this.box('#111',x-1.5,.08,15.4,.08,.04,2.2);this.box('#111',x+1.5,.08,15.4,.08,.04,2.2)}
  // carts and a pallet
  const cart=(x,z)=>{this.box('#c0c7d1',x,.55,z,.7,.08,.95);this.box('#c0c7d1',x,.85,z-.4,.7,.55,.06);for(const sx of[-.28,.28])for(const sz of[-.38,.38])this.box('#222',x+sx,.12,z+sz,.1,.12,.1);
   this.box('#adb5bd',x,.7,z,.62,.28,.8)};
  cart(-8.6,13.6);cart(-7.6,13.8);cart(8.8,13.5);
  this.box('#8d6a3f',9.4,.18,11.6,1.4,.28,1.1);this.box('#e9c46a',9.4,.55,11.6,1.2,.46,.9);
  // produce bins by the near corner, still outside the painted court
  for(let i=0;i<4;i++){this.box('#6b4f2a',-14.2,.4,-6+i*1.3,1.3,.8,1.1);this.box(['#d62828','#f4a261','#80b918','#f72585'][i],-14.2,.88,-6+i*1.3,1.1,.16,.9)}
  this.hoopSide(-1);this.hoopSide(1)}
 court2(){this.flat(this.col('#111316'),-13,13,-10,22,-.004,'floor');this.flat(this.col('#737373'),-13,13,-17,-9,.01);
  this.wall(this.col('#262626'),-13,13,0,10,-17.1);this.wall(teal(),-7,7,.6,8.5,-17,0);
  for(const s of[-1,1]){this.box('#262626',s*13.2,5,-1,.3,10,32);for(let z=-7;z<12;z+=4.5){this.box('#8fc4d0',s*13,6,z,.04,1.6,2.4,0);this.box('#3b2618',s*12.95,1.8,z+2,.1,3.6,1)}
   const x=s*5;this.box('#a9adb3',x,.4,-12.5,3,.4,1);this.box('#a9adb3',x,.85,-12.95,3,.7,.25);this.box('#20232b',x+s*2.3,.5,-11.4,.9,.8,.9);this.box('#2a1c12',x,.3,-10.9,1.6,.12,.8);
   this.box('#111316',x-s*2,.7,-12.6,.06,1.4,.06);this.box('#ffdca0',x-s*2,1.55,-12.6,.45,.35,.45,0);for(const d of[-9,9]){this.box('#ffd9a0',d*s*.9,3.6,-16.9,.25,.6,.1,0)}}
  for(let y=.4;y<3;y+=.7)this.box('#3b2618',11,y,-12,2,.08,.6);for(const x of[10,12])this.box('#3b2618',x,1.4,-12,.1,2.8,.6);
  for(const s of[-.8,.8])this.box('#111316',s,7,-6.55,.1,6,.1);for(let y=4.4;y<10;y+=1)this.box('#111316',0,y,-6.55,1.7,.07,.07);
  this.wall(amber(),-.9,.9,2.9,4,-6.44,0);this.box('#b91c1c',0,3.05,-6.3,.3,.06,.3,0)}
 build(){this.dispose();seed=1+this.idx;this.map=new Map();this.solid={};this['court'+this.idx]();const far=this.idx==2;this.wall(word(),far?-3.2:-2.6,far?3.2:2.6,far?5.7:4.55,far?7.3:5.85,far?-16.9:-9.45,0);this.flat(floor(this.idx),-9,9,-8,12,.005,'floor');
  for(const[c,m]of this.map){const tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
   for(const b of Object.values(m)){b.tex=tex;b.vao=gl.createVertexArray();gl.bindVertexArray(b.vao);b.buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b.buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(b.d),gl.STATIC_DRAW);
    for(const[l,s,o]of[[0,3,0],[1,2,12]]){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,20,o)}b.n=b.d.length/5;delete b.d;this.batches.push(b)}}
  this.map=null;this.built=this.idx}
 dispose(){for(const b of this.batches){gl.deleteTexture(b.tex);gl.deleteBuffer(b.buf);gl.deleteVertexArray(b.vao)}this.batches=[]}
 program(){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,'layout(location=0)in vec3 p;layout(location=1)in vec2 u;uniform mat4 VP;uniform float flip;out vec3 w;out vec2 v;void main(){w=vec3(p.x,p.y*flip,p.z);v=u;gl_Position=VP*vec4(w,1.);}'],
   [gl.FRAGMENT_SHADER,'in vec3 w;in vec2 v;uniform sampler2D t;uniform float lit;uniform vec3 tint;out vec4 o;void main(){vec4 s=texture(t,v);if(s.a<.5)discard;vec3 b=pow(s.rgb,vec3(2.2));if(lit>.5){vec3 n=normalize(cross(dFdx(w),dFdy(w)));b*=tint*(.75+.35*abs(dot(n,normalize(vec3(.4,.8,.45)))));}o=vec4(pow(b,vec3(1./2.05)),0.);}']]){const h=gl.createShader(t);gl.shaderSource(h,'#version 300 es\nprecision highp float;'+s);gl.compileShader(h);gl.attachShader(p,h)}gl.linkProgram(p);return p}
 draw(VP){const was=gl.getParameter(gl.CURRENT_PROGRAM),cull=gl.isEnabled(gl.CULL_FACE);gl.activeTexture(gl.TEXTURE0);const old=gl.getParameter(gl.TEXTURE_BINDING_2D);
  if(this.built!=this.idx)this.build();this.pg||=this.program();const U=n=>gl.getUniformLocation(this.pg,n);gl.useProgram(this.pg);gl.disable(gl.CULL_FACE);
  gl.uniformMatrix4fv(U('VP'),false,VP);gl.uniform3fv(U('tint'),[[.75,.8,1.15],[1.08,1.1,1.04],[1.05,.98,.9]][this.idx]);
  const pass=(group,flip)=>{gl.uniform1f(U('flip'),flip);for(const b of this.batches)if(b.group==group){gl.uniform1f(U('lit'),b.lit);gl.bindTexture(gl.TEXTURE_2D,b.tex);gl.bindVertexArray(b.vao);gl.drawArrays(gl.TRIANGLES,0,b.n)}};
  // glossy floors: draw the room mirrored, then lay a slightly see-through floor over it
  pass('world',-1);gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendColor(0,0,0,[.76,.9,.84][this.idx]);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);pass('floor',1);gl.disable(gl.BLEND);pass('world',1);
  gl.bindTexture(gl.TEXTURE_2D,old);gl.bindVertexArray(null);gl.useProgram(was);if(cull)gl.enable(gl.CULL_FACE)}
}
window.lodge=new MyCourtManager();
})();

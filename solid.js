// My Park and My Court scenery is solid: you can't walk through it
(()=>{const P=window.parkApi,R=.32;let key=null,size=0,court=false,boxes=[];
// anything standing between shin and head height blocks; floors, lines and overhead things do not
const add=(x0,z0,x1,z1,y0,y1)=>{if(y1>.3&&y0<1.4&&!(x1-x0>12&&z1-z0>12))boxes.push([x0,z0,x1,z1])};
function collect(mine){boxes=[];
 if(mine){for(const{lo,hi}of window.lodge.boxes())add(lo[0],lo[2],hi[0],hi[2],lo[1],hi[1]);return}
 for(const q of P.L){const[x,y,z]=q.p;
  if(q.nat){if(q.nat=='palm'){const r=.22*q.S[0];add(x-r,z-r,x+r,z+r,0,3)}continue}
  const w=q.S[0]*(q.m===sphere?2:1),h=q.S[1]*(q.m===sphere?2:1),d=q.S[2]*(q.m===sphere?2:1);
  add(x-w/2,z-d/2,x+w/2,z+d/2,y-h/2,y+h/2)}
 P.C.forEach(([,x,z],i)=>{const a=window.parkAngle(i),px=x-6.9*Math.sin(a),pz=z-6.9*Math.cos(a);add(px-.12,pz-.12,px+.12,pz+.12,0,3)})}
function push(){for(let pass=0;pass<2;pass++)for(const[x0,z0,x1,z1]of boxes){
 const nx=Math.max(x0,Math.min(me.x,x1)),nz=Math.max(z0,Math.min(me.z,z1)),dx=me.x-nx,dz=me.z-nz,d=Math.hypot(dx,dz);
 if(d>=R)continue;
 if(d>1e-4){me.x+=dx/d*(R-d);me.z+=dz/d*(R-d)}
 else{const out=[[me.x-x0,-1,0],[x1-me.x,1,0],[me.z-z0,0,-1],[z1-me.z,0,1]].sort((a,b)=>a[0]-b[0])[0];me.x+=out[1]*(out[0]+R);me.z+=out[2]*(out[0]+R)}}}
const base=update;
update=dt=>{base(dt);if(game.mode!='mypark'||selecting)return;
 const mine=document.body.classList.contains('mycourt'),src=mine?window.lodge:P.L;
 if(src!==key||mine!==court||(!mine&&P.L.length!==size)){key=src;court=mine;size=mine?0:P.L.length;collect(mine)}
 push();
 if(!mine)for(const a of window.npcList?.()||[]){if(a.gs?.dead)continue;const x=me.x-a.x,z=me.z-a.z,d=Math.hypot(x,z);if(d<.65&&d>1e-4){me.x=a.x+x/d*.65;me.z=a.z+z/d*.65}}};
window.solidBoxes=()=>boxes;
})();

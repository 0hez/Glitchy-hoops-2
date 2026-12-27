'use strict';
// Court surroundings and wildlife. Drawn after the world, using the same object shader.
(()=>{
const YAW=a=>axisAngle([0,1,0],a),ROLL=a=>axisAngle([0,0,1],a);
const put=(m,p,S,col,id=6,M=identity3)=>{obj.use({style:0});drawObj(m,p,S,id,M,col)};
// a part placed relative to a creature at position o facing angle a (+z is forward)
const part=(o,a,l,m,S,col,roll=0,id=6)=>{const M=YAW(a);put(m,add(o,rot(M,l)),S,col,id,(roll?mmul(M,ROLL(roll)):M).flat())};
const bench=(x,z,a)=>{const o=[x,0,z],w=[.5,.3,.15];part(o,a,[0,.45,0],cube,[2.2,.1,.55],w);part(o,a,[0,.85,-.27],cube,[2.2,.4,.08],w);
 for(const s of[-.9,.9])part(o,a,[s,.22,0],cube,[.1,.44,.45],[.12,.12,.14])};
const tree=(x,z,h,leaf)=>{put(cyl,[x,h*.4,z],[h*.1,h*.8,h*.1],[.3,.2,.12]);
 for(const[dx,dy,dz,s]of[[0,1,0,.62],[-.22,.8,.08,.42],[.24,.84,-.06,.45],[.03,.74,.22,.38]])put(sphere,[x+dx*h,dy*h,z+dz*h],[h*s,h*s*.8,h*s],leaf,9)};
const pine=(x,z,h)=>{put(cyl,[x,h*.2,z],[h*.08,h*.4,h*.08],[.3,.2,.12]);for(let i=0;i<3;i++)put(cone,[x,h*(.45+i*.22),z],[h*(.55-i*.12),h*.4,h*(.55-i*.12)],[.07,.23,.14],9)};
const rock=(x,z,s,c=[.3,.29,.28])=>put(sphere,[x,s*.25,z],[s,s*.6,s*.8],c,9);
const flowers=(x,z,c)=>{for(let i=0;i<9;i++)put(sphere,[x+sin(i*2.4)*i*.13,.12,z+cos(i*2.4)*i*.13],[.14,.14,.14],c)};
function dragon(t,cx,cy,cz,rx,rz,sp,col,belly,size=1){
 const at=u=>[cx+cos(u)*rx,cy+sin(u*3)*1.2,cz+sin(u)*rz],u=t*sp,dir=(a,b)=>Math.atan2(a[0]-b[0],a[2]-b[2]);
 for(let i=13;i>=0;i--){const q=u-i*.055*size,p=at(q),s=(i?1-i*.058:1.1)*size;p[1]+=sin(t*4-i*.6)*.25*size;
  const a=dir(at(q+.02),at(q));put(sphere,p,[s,s*.85,s],i%2?col:belly);
  if(i==0){part(p,a,[0,0,.7*size],sphere,[.7*size,.55*size,1*size],col);
   for(const d of[-1,1]){part(p,a,[d*.3*size,.65*size,0],cone,[.2*size,.8*size,.2*size],[.9,.85,.6],-d*.4);part(p,a,[d*.27*size,.2*size,.9*size],sphere,[.16*size,.16*size,.16*size],[1,.8,.1],0,7)}}
  if(i==3)for(const d of[-1,1]){const f=sin(t*5)*.6;part(p,a,[d*1.5*size*cos(f),sin(f)*1.5*size,0],cube,[2.6*size,.08,1.2*size],col,d*f);
   part(p,a,[d*3.1*size*cos(f),sin(f)*3.1*size*1.3,-.3*size],cube,[1.4*size,.06,.7*size],belly,d*f*1.6)}}}
function bird(t,cx,cy,cz,r,sp,col,s=1){const u=t*sp,p=[cx+cos(u)*r,cy+sin(t+r)*.4,cz+sin(u)*r*.5],a=Math.atan2(-sin(u)*sp,cos(u)*.5*sp),f=sin(t*9+r)*.6;
 part(p,a,[0,0,0],sphere,[.3*s,.25*s,.7*s],col);part(p,a,[0,.1*s,.45*s],sphere,[.22*s,.22*s,.22*s],col);
 for(const d of[-1,1])part(p,a,[d*.45*s,sin(f)*.35*s,0],cube,[.8*s,.04,.3*s],col,d*f)}
// four-legged animal pacing back and forth between two x positions
function beast(t,x0,x1,z,s,col,head,antlers){const w=t*.25+z,x=mix(x0,x1,(sin(w)+1)/2),a=cos(w)>0?PI/2*Math.sign(x1-x0):-PI/2*Math.sign(x1-x0),o=[x,0,z];
 part(o,a,[0,.75*s,0],sphere,[.7*s,.65*s,1.25*s],col);part(o,a,[0,1.15*s,.7*s],sphere,[.4*s,.4*s,.5*s],head);
 for(const d of[-1,1])for(const e of[-1,1])part(o,a,[d*.22*s,.3*s,e*.38*s+sin(t*4+d*e)*.08*s],cyl,[.13*s,.6*s,.13*s],head);
 if(antlers)for(const d of[-1,1])part(o,a,[d*.18*s,1.55*s,.65*s],cone,[.09*s,.6*s,.09*s],[.75,.65,.45],-d*.5)}
function common(){
 bench(-9,-3,PI/2);bench(9,-3,-PI/2);bench(-4.5,-9.6,0);bench(4.5,-9.6,0);
 for(const[x,z]of[[-8.2,-6],[-8.5,-1.2],[8.3,-5.2],[-2.2,-9.3],[6.7,-9.1],[-7,-8.8]])put(sphere,[x,BR,z],[BR,BR,BR],[1,1,1],2)}
const scenes={
 halong(t){for(const[x,z,h]of[[-10,-10,4.2],[10.5,-9,4.8],[-12,-4,3.6],[12,1,3.8],[-7,-12.5,3.4],[8,-12,3.2]])tree(x,z,h,[.12,.38,.14]);
  for(let i=0;i<14;i++){const x=(i<7?-11.5:11)+(i%7)*.22,z=-7+(i%3)*.3;put(cyl,[x,1.6,z],[.09,3.2+(i%4)*.3,.09],[.45,.55,.18])}
  flowers(-9.5,-8,[.95,.35,.55]);flowers(9.5,-7,[1,.75,.2]);rock(11,-6,1.6);rock(-10,1,1.3);
  for(const s of[-1,1]){put(cyl,[s*8.6,1.2,-9.8],[.12,2.4,.12],[.35,.1,.08]);put(sphere,[s*8.6,2.5,-9.8],[.5,.6,.5],[1,.3,.12],7)}
  dragon(t,0,9,-27,17,8,.28,[.75,.12,.08],[.95,.65,.15],1.3);dragon(t+9,0,13,-45,26,10,-.2,[.08,.45,.3],[.6,.85,.45],1.6);
  for(let i=0;i<4;i++)bird(t+i*.5,-4,6+i*.3,-18,7+i,.5,[.95,.95,.92])},
 alps(t){for(let i=0;i<16;i++){const s=i%2?1:-1;pine(s*(10+(i*7%5)),-13+i*1.1,3+(i%3))}for(const x of[-7,-3,3,7])pine(x,-13,3.4);
  put(cyl,[-9.6,.3,1.5],[.6,2.4,.6],[.35,.22,.12],6,axisAngle([1,0,0],PI/2).flat());flowers(9,-8,[.95,.95,1]);flowers(-9,-8,[.6,.4,.95]);rock(9.8,0,1.5);
  beast(t,-8,-2,-11,1,[.5,.3,.16],[.4,.24,.13],true);beast(t,9,4,-11.5,1.15,[.92,.9,.86],[.25,.18,.14]);
  bird(t,0,9,-20,9,.35,[.25,.16,.1],2);dragon(t,0,14,-48,28,9,.18,[.25,.4,.7],[.8,.85,.95],1.5)},
 iceland(t){for(const[x,z,s]of[[-10,-9,2.6],[10,-10,3],[11,-2,1.8],[-11,0,2],[-6,-11.5,1.4],[7,-12,1.7]])rock(x,z,s,[.13,.13,.14]);
  for(const[x,z]of[[-9,-6],[9.5,-7],[-12,-12]])flowers(x,z,[.55,.3,.75]);
  beast(t,-7,-1,-10.8,.8,[.93,.92,.88],[.12,.1,.1]);beast(t,8,3,-11.6,.75,[.9,.89,.85],[.12,.1,.1]);beast(t+7,-9,-4,-13,.7,[.85,.83,.8],[.12,.1,.1]);
  for(let i=0;i<8;i++){const u=(t*.6+i/8)%1;put(sphere,[12,u*4,-12],[.4+u,.5+u,.4+u],[.92,.94,.97],7)}
  dragon(t,0,10,-30,18,8,.24,[.35,.7,.9],[.92,.97,1],1.4);for(let i=0;i<3;i++)bird(t+i,4,5+i,-16,6+i*2,.45,[.1,.1,.12])},
 city(t,glow){for(const[x,z]of[[-9.3,-8.5],[9.3,-8.5],[-9.3,3],[9.3,3]]){put(cube,[x,.25,z],[.9,.5,.9],[.45,.43,.4]);tree(x,z,2.8,[.16,.34,.1])}
  for(const s of[-1,1]){put(cyl,[s*8,1.8,-9.6],[.1,3.6,.1],[.1,.1,.12]);put(sphere,[s*8,3.7,-9.6],[.4,.4,.4],glow?[1,.9,.55]:[.85,.85,.8],glow?7:6)}
  put(cyl,[8.4,.4,-7.5],[.35,.8,.35],[.8,.08,.06]);put(sphere,[8.4,.82,-7.5],[.4,.3,.4],[.8,.08,.06]);put(cyl,[-8.5,.45,-7.6],[.6,.9,.6],[.1,.25,.18]);
  beast(t,-6,3,-10.4,.55,[.72,.5,.25],[.55,.35,.18]);
  for(let i=0;i<5;i++){const x=-8.3-(i%2)*.4,z=1-i*.8,peck=max(0,sin(t*4+i*2))*.1;put(sphere,[x,.16,z],[.22,.2,.34],[.42,.45,.52]);put(sphere,[x,.32-peck,z+.17],[.13,.13,.13],[.25,.35,.38])}
  for(let i=0;i<4;i++)bird(t+i*.4,0,7+i*.3,-14,6+i,.55,[.45,.47,.55],.8)}
};
const base=drawWorld;
drawWorld=(cam,shadow)=>{base(cam,shadow);
 const t=performance.now()/1000,kind=scenes[theme.pano]?theme.pano:'city';
 obj.use({VP:cam.VP,eye:cam.eye});common();scenes[kind](t,theme.night)};
})();

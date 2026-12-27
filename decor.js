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
function common(){
 bench(-9,-3,PI/2);bench(9,-3,-PI/2);bench(-4.5,-9.6,0);bench(4.5,-9.6,0);
 for(const[x,z]of[[-8.2,-6],[-8.5,-1.2],[8.3,-5.2],[-2.2,-9.3],[6.7,-9.1],[-7,-8.8]])put(sphere,[x,BR,z],[BR,BR,BR],[1,1,1],2)}
const scenes={
 halong(t){for(const[x,z,h]of[[-16.5,-12,4.2],[16.8,-11,4.8],[-17,-4,3.6],[17,1,3.8],[-7,-12.5,3.4],[8,-12,3.2]])tree(x,z,h,[.12,.38,.14]);
  for(let i=0;i<14;i++){const x=(i<7?-17:16)+(i%7)*.22,z=-7+(i%3)*.3;put(cyl,[x,1.6,z],[.09,3.2+(i%4)*.3,.09],[.45,.55,.18])}
  flowers(-9.5,-8,[.95,.35,.55]);flowers(9.5,-7,[1,.75,.2]);rock(11,-6,1.6);rock(-10,1,1.3);
  for(const s of[-1,1]){put(cyl,[s*8.6,1.2,-9.8],[.12,2.4,.12],[.35,.1,.08]);put(sphere,[s*8.6,2.5,-9.8],[.5,.6,.5],[1,.3,.12],7)}},
 alps(t){for(let i=0;i<16;i++){const s=i%2?1:-1;pine(s*(16+(i*7%5)),-13+i*1.1,3+(i%3))}for(const x of[-7,-3,3,7])pine(x,-13,3.4);
  put(cyl,[-9.6,.3,1.5],[.6,2.4,.6],[.35,.22,.12],6,axisAngle([1,0,0],PI/2).flat());flowers(9,-8,[.95,.95,1]);flowers(-9,-8,[.6,.4,.95]);rock(9.8,0,1.5);},
 iceland(t){for(const[x,z,s]of[[-10,-9,2.6],[10,-10,3],[11,-2,1.8],[-11,0,2],[-6,-11.5,1.4],[7,-12,1.7]])rock(x,z,s,[.13,.13,.14]);
  for(const[x,z]of[[-9,-6],[9.5,-7],[-12,-12]])flowers(x,z,[.55,.3,.75]);
  for(let i=0;i<8;i++){const u=(t*.6+i/8)%1;put(sphere,[12,u*4,-12],[.4+u,.5+u,.4+u],[.92,.94,.97],7)}},
 city(t,glow){for(const[x,z]of[[-9.3,-8.5],[9.3,-8.5],[-9.3,3],[9.3,3]]){put(cube,[Math.sign(x)*15,.25,z],[.9,.5,.9],[.45,.43,.4]);tree(Math.sign(x)*15,z,2.8,[.16,.34,.1])}
  for(const s of[-1,1]){put(cyl,[s*8,1.8,-9.6],[.1,3.6,.1],[.1,.1,.12]);put(sphere,[s*8,3.7,-9.6],[.4,.4,.4],glow?[1,.9,.55]:[.85,.85,.8],glow?7:6)}
  put(cyl,[8.4,.4,-7.5],[.35,.8,.35],[.8,.08,.06]);put(sphere,[8.4,.82,-7.5],[.4,.3,.4],[.8,.08,.06]);put(cyl,[-8.5,.45,-7.6],[.6,.9,.6],[.1,.25,.18]);}
};
const base=drawWorld;
drawWorld=(cam,shadow)=>{base(cam,shadow);
 const t=performance.now()/1000,kind=scenes[theme.pano]?theme.pano:'city';
 obj.use({VP:cam.VP,eye:cam.eye});common();scenes[kind](t,theme.night)};
})();

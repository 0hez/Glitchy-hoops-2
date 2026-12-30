// The mycourt3d.html lodge drawn by the game's own WebGL (no extra library)
window.lodge=(()=>{const K=.7625,TZ=1.817,list=[];
class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){this.x=x;this.y=y;this.z=z;return this}copy(v){return this.set(v.x,v.y,v.z)}add(v){return this.set(this.x+v.x,this.y+v.y,this.z+v.z)}multiplyScalar(s){return this.set(this.x*s,this.y*s,this.z*s)}distanceTo(v){return Math.hypot(this.x-v.x,this.y-v.y,this.z-v.z)}}
const Q=(o,a,b,c,d,u=[[0,0],[1,0],[1,1],[0,1]])=>[0,1,2,0,2,3].forEach(i=>o.push([[a,b,c,d][i],u[i]]));
const geo=f=>function(...a){this.v=[];f(this.v,...a)};
class Tex{constructor(c){this.image=c;this.repeat={x:1,y:1,set(x,y){this.x=x;this.y=y}};this.offset={x:0,y:0,set:this.repeat.set}}clone(){return new Tex(this.image)}}
const cx=document.createElement('canvas').getContext('2d');
class Color{constructor(c){this.set(c)}set(c){cx.fillStyle=c;const h=cx.fillStyle;this.rgb=[1,3,5].map(i=>Math.pow(parseInt(h.slice(i,i+2),16)/255,2.2));return this}convertSRGBToLinear(){return this}}
class Mat{constructor(o={}){Object.assign(this,o);this.color=o.color instanceof Color?o.color:new Color(typeof o.color=='number'?'#'+o.color.toString(16).padStart(6,'0'):'#fff');if(o.emissive){this.unlit=true;this.color=new Color('#'+o.emissive.toString(16).padStart(6,'0'))}}}
const THREE={Vector3:V,CanvasTexture:Tex,Color,RepeatWrapping:1,DoubleSide:2,MeshStandardMaterial:Mat,MeshBasicMaterial:class extends Mat{constructor(o){super(o);this.unlit=true}},
Mesh:class{constructor(g,m){this.geometry=g;this.material=m;this.position=new V();this.rotation={x:0,y:0,z:0,order:'XYZ',set(x,y,z){this.x=x;this.y=y;this.z=z}}}lookAt(t){this.dir=[t.x-this.position.x,t.y-this.position.y,t.z-this.position.z]}},
Shape:class{constructor(p){this.p=p}},Vector2:class{constructor(x,y){this.x=x;this.y=y}},
ShapeGeometry:geo((o,s)=>{for(let i=1;i<s.p.length-1;i++)for(const q of[s.p[0],s.p[i],s.p[i+1]])o.push([[q.x,q.y,0],[q.x,q.y]])}),
PlaneGeometry:geo((o,w,h)=>Q(o,[-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0])),
BoxGeometry:geo((o,w,h,d)=>{const x=w/2,y=h/2,z=d/2;Q(o,[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]);Q(o,[x,-y,-z],[-x,-y,-z],[-x,y,-z],[x,y,-z]);Q(o,[x,-y,z],[x,-y,-z],[x,y,-z],[x,y,z]);Q(o,[-x,-y,-z],[-x,-y,z],[-x,y,z],[-x,y,-z]);Q(o,[-x,y,z],[x,y,z],[x,y,-z],[-x,y,-z]);Q(o,[-x,-y,-z],[x,-y,-z],[x,-y,z],[-x,-y,z])}),
CylinderGeometry:geo((o,a,b,h,n)=>{for(let i=0;i<n;i++){const p=(j,r,y)=>[Math.sin(j/n*6.2832)*r,y,Math.cos(j/n*6.2832)*r],u=i/n,w=(i+1)/n;Q(o,p(i,b,-h/2),p(i+1,b,-h/2),p(i+1,a,h/2),p(i,a,h/2),[[u,0],[w,0],[w,1],[u,1]]);Q(o,[0,h/2,0],p(i,a,h/2),p(i+1,a,h/2),[0,h/2,0]);Q(o,[0,-h/2,0],p(i+1,b,-h/2),p(i,b,-h/2),[0,-h/2,0])}}),
SphereGeometry:geo((o,r)=>{const p=(i,j)=>{const t=i/8*3.1416,f=j/12*6.2832;return[r*Math.sin(t)*Math.cos(f),r*Math.cos(t),r*Math.sin(t)*Math.sin(f)]};for(let i=0;i<8;i++)for(let j=0;j<12;j++)Q(o,p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),[[j/12,1-i/8],[j/12,1-(i+1)/8],[(j+1)/12,1-(i+1)/8],[(j+1)/12,1-i/8]])})};
const S={add:m=>list.push(m)};
let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;
// canvas textures
function tex(w,h,draw,rx,ry){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;if(rx){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry)}return t}
const planks=(base,rx,ry)=>tex(512,512,g=>{for(let x=0;x<512;x+=32){let y=-rnd()*200;while(y<512){const l=120+rnd()*200;g.fillStyle=`hsl(${base[0]},${base[1]}%,${base[2]+rnd()*5-2}%)`;g.fillRect(x,y,31,l-2);for(let i=0;i<9;i++){g.strokeStyle=`rgba(${i%2?'255,255,255,.05':'0,0,0,.18'})`;g.beginPath();const px=x+rnd()*30;g.moveTo(px,y);g.bezierCurveTo(px+4,y+l/3,px-4,y+l*.6,px,y+l);g.stroke()}y+=l}}},rx,ry);
const M=(o)=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8},o));
const col=c=>M({color:new THREE.Color(c).convertSRGBToLinear()});
const beam=col('#3a2113'),black=col('#111316'),white=col('#f2f2f2'),navy=col('#101c3a'),orange=col('#e8731f'),gold=col('#d9a441'),red=col('#b3201c');
const wall=M({map:planks([24,48,28],5,1.4)}),ceil=M({map:planks([26,55,30],6,5),side:THREE.DoubleSide});
function mesh(geo,mat,x,y,z,p=S){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m}
const box=(w,h,d,mat,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);
const cyl=(a,b,h,mat,x,y,z,n=16)=>mesh(new THREE.CylinderGeometry(a,b,h,n),mat,x,y,z);
const ball=(r,mat,x,y,z)=>mesh(new THREE.SphereGeometry(r,20,14),mat,x,y,z);
const flat=(t,w,h,x,y,z,ry=0)=>{const m=mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true}),x,y,z);m.rotation.y=ry;return m};
function bar(a,b,t,mat){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),m=box(t,t,A.distanceTo(B),mat,0,0,0);m.position.copy(A).add(B).multiplyScalar(.5);m.lookAt(B);return m}
// floor
const floor=mesh(new THREE.PlaneGeometry(30,36),M({map:planks([215,9,21],4,4),roughness:.35,metalness:.15}),0,0,0);floor.rotation.x=-Math.PI/2;
// court paint and lines: canvas maps x -11..11, z -14..14 (40px per unit)
const court=tex(880,1120,g=>{const X=x=>(x+11)*40,Z=z=>(z+14)*40;
 g.strokeStyle='#101c3a';g.lineWidth=44;g.strokeRect(22,22,836,1076);
 g.fillStyle='#101c3a';g.fillRect(X(-3),Z(-12.8),240,Z(-5.4)-Z(-12.8));
 g.strokeStyle='#fff';g.lineWidth=4;const L=(a,b,c,d)=>{g.beginPath();g.moveTo(X(a),Z(b));g.lineTo(X(c),Z(d));g.stroke()};
 g.strokeRect(X(-10),Z(-12.8),800,Z(12.8)-Z(-12.8));g.strokeRect(X(-3),Z(-12.8),240,Z(-5.4)-Z(-12.8));L(-10,0,10,0);
 for(const s of[-1,1])for(let i=0;i<4;i++)L(s*3,-11+i*1.3,s*3.45,-11+i*1.3);
 const arc=(z,r,a,b,d)=>{g.setLineDash(d||[]);g.beginPath();g.arc(X(0),Z(z),r*40,a,b);g.stroke();g.setLineDash([])};
 arc(-5.4,2.3,0,Math.PI);arc(-5.4,2.3,Math.PI,2*Math.PI,[22,18]);
 L(-8.8,-12.8,-8.8,-8.6);L(8.8,-12.8,8.8,-8.6);arc(-10.8,9.1,.25,Math.PI-.25);
 g.fillStyle='#1b56b8';g.beginPath();g.arc(X(0),Z(0),130,0,7);g.fill();arc(0,3.25,0,7);arc(0,3.6,0,7);
 g.fillStyle='#fff';g.textAlign='center';g.font='900 46px system-ui';g.fillText('MYCOURT',X(0),Z(0)+16,236)});
const paint=mesh(new THREE.PlaneGeometry(22,28),M({map:court,transparent:true,roughness:.35}),0,.01,0);paint.rotation.x=-Math.PI/2;
// ball with seams
const bmat=M({map:tex(256,128,g=>{g.fillStyle='#e8731f';g.fillRect(0,0,256,128);g.fillStyle='#221';for(let x=0;x<256;x+=64)g.fillRect(x,0,3,128);g.fillRect(0,63,256,3)})});
ball(.38,bmat,-7.5,.38,-3);
// walls
box(.4,1.15,36,wall,-15.2,4.275,0);box(.4,1.05,36,wall,-15.2,6.475,0);for(const[a,b]of[[-18,-11.5],[-6.5,-3.5],[1.5,4.5],[9.5,18]])box(.4,7,b-a,wall,-15.2,3.5,(a+b)/2);box(.4,7,36,wall,15.2,3.5,0);box(30,4.4,.4,wall,0,2.2,-16.2);
const forest=tex(256,256,g=>{const s=g.createLinearGradient(0,0,0,256);s.addColorStop(0,'#d8e8ff');s.addColorStop(1,'#9fbbd0');g.fillStyle=s;g.fillRect(0,0,256,256);for(let i=0;i<70;i++){const x=rnd()*256,y=80+rnd()*150,h=50+rnd()*70;g.fillStyle=`hsl(${110+rnd()*30},35%,${18+rnd()*16}%)`;for(let k=0;k<3;k++){g.beginPath();g.moveTo(x,y+k*h/5);g.lineTo(x-h/5-k*5,y+h/2+k*h/5);g.lineTo(x+h/5+k*5,y+h/2+k*h/5);g.fill()}}g.fillStyle='#4d5b32';g.fillRect(0,235,256,21)});
function windowAt(w,h,y,z,cols,rows){const x=-14.97;for(let i=0;i<=cols;i++)box(.1,h,i%(cols/2)?.06:.16,beam,x+.04,y,z-w/2+i*w/cols);for(let j=0;j<=rows;j++)box(.1,.08,w,beam,x+.04,y-h/2+j*h/rows,z)}
function jersey(n,c){return tex(128,160,g=>{g.fillStyle='#c9a45a';g.fillRect(0,0,128,160);g.fillStyle='#eee8d8';g.fillRect(8,8,112,144);g.fillStyle=c;g.beginPath();[[34,22],[50,22],[64,40],[78,22],[94,22],[92,60],[104,72],[104,140],[24,140],[24,72],[36,60]].forEach(p=>g.lineTo(...p));g.fill();g.fillStyle='#fff';g.textAlign='center';g.font='900 44px system-ui';g.fillText(n,64,112);g.font='800 12px system-ui';g.fillText('MYCOURT',64,74,62)})}
[-9,-1,7].forEach(z=>{windowAt(5,3.6,1.9,z,4,4);windowAt(5,1.1,5.4,z,4,1)});
[[-13,'33','#14603a'],[-5,'32','#c89a1c'],[3,'23','#14603a'],[11,'7','#c89a1c']].forEach(([z,n,c])=>{box(.5,7,.6,beam,-14.85,3.5,z);flat(jersey(n,c),1.1,1.4,-14.58,2.7,z,Math.PI/2)});
box(.3,.3,36,beam,-14.85,4.3,0);
// A-frame ceiling and trusses (eaves y 7, ridge y 13)
const pitch=Math.atan2(6,15),len=Math.hypot(15,6);
for(const s of[-1,1]){const p=mesh(new THREE.PlaneGeometry(len,36),ceil,s*7.5,10,0);p.rotation.order='ZXY';p.rotation.set(-Math.PI/2,0,-s*pitch);}
for(let z=-15.6;z<=17;z+=5.4){bar([-15,6.85,z],[0,12.85,z],.4,beam);bar([15,6.85,z],[0,12.85,z],.4,beam);bar([-7.5,9.8,z],[7.5,9.8,z],.25,beam)}
for(const x of[-10,-5,0,5,10])bar([x,12.9-Math.abs(x)*.4,-16],[x,12.9-Math.abs(x)*.4,18],.22,beam);
// outdoors: sky with clouds and hazy hills, lawn, 3D pines and bushes
const sky=tex(1024,512,g=>{const d=g.createLinearGradient(0,0,0,512);d.addColorStop(0,'#5f93d6');d.addColorStop(.75,'#cfe2f4');g.fillStyle=d;g.fillRect(0,0,1024,512);
 for(let i=0;i<260;i++){const x=(i%13)*85+rnd()*120,y=50+(i%3)*75+rnd()*45,q=14+rnd()*34,c=g.createRadialGradient(x,y,0,x,y,q);c.addColorStop(0,'rgba(255,255,255,.55)');c.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=c;g.fillRect(x-q,y-q,q*2,q*2)}
 for(const[h,c]of[[300,'#93abc4'],[355,'#64839a'],[410,'#3f5f55']]){g.fillStyle=c;g.beginPath();g.moveTo(0,512);for(let x=0;x<=1040;x+=26)g.lineTo(x,h+Math.sin(x/90+h)*30+rnd()*16);g.lineTo(1024,512);g.fill()}});
flat(sky,90,34,0,13,-34);flat(sky,80,30,-36,11,0,Math.PI/2);
const speck=(h,sat,l)=>tex(128,128,g=>{g.fillStyle=`hsl(${h},${sat}%,${l}%)`;g.fillRect(0,0,128,128);for(let i=0;i<900;i++){g.fillStyle=`hsl(${h+rnd()*24-12},${sat}%,${l+rnd()*26-13}%)`;g.fillRect(rnd()*128,rnd()*128,2,3+rnd()*6)}});
const needles=[speck(128,38,24),speck(105,36,29),speck(145,32,21)].map(map=>M({map,roughness:1})),bark=M({map:speck(24,40,22)}),grass=M({map:speck(95,40,33),roughness:1});
box(20,.1,70,grass,-25.6,-.1,0);box(70,.1,18,grass,0,-.1,-25.5);
function pine(x,z,h){cyl(h*.025,h*.045,h*.4,bark,x,h*.2,z,7);const m=needles[rnd()*3|0];for(let k=0;k<6;k++){const c=cyl(0,h*.23*(1-k*.13),h*.24,m,x+rnd()*.16-.08,h*(.27+k*.13),z+rnd()*.16-.08,9);c.rotation.y=rnd()*6}}
for(let i=0;i<34;i++)pine(-18.5-rnd()*13,-22+i*1.15+rnd(),4+rnd()*5);
for(let i=0;i<30;i++)pine(-20+i*1.4+rnd(),-19.5-rnd()*10,6.5+rnd()*6);
for(let i=0;i<36;i++){const q=.3+rnd()*.5;ball(q,needles[i%3],-16.6-rnd()*3,q*.6,-13+i*.65)}
// gable glass, chimney and loft
const gable=new THREE.Shape([[-15,4.4],[15,4.4],[15,7],[0,13],[-15,7]].map(p=>new THREE.Vector2(...p)));
const gt=forest.clone();gt.needsUpdate=true;gt.wrapS=gt.wrapT=THREE.RepeatWrapping;gt.repeat.set(1/7,1/8.6);gt.offset.set(0,-.5);

for(let x=-12;x<=12;x+=3){const top=13-Math.abs(x)*.4;box(.18,top-4.4,.2,beam,x,(top+4.4)/2,-15.9)}
const stone=M({map:tex(256,256,g=>{g.fillStyle='#3b332c';g.fillRect(0,0,256,256);for(let y=0;y<256;y+=28)for(let x=-20+rnd()*20;x<256;){const w=28+rnd()*34;g.fillStyle=`hsl(${22+rnd()*18},${12+rnd()*15}%,${32+rnd()*24}%)`;g.beginPath();g.ellipse(x+w/2,y+14,w/2-2,12,0,0,7);g.fill();x+=w}},2,3),roughness:1});
cyl(1.3,2.4,7.4,stone,4,8.1,-15.6,8);box(5,1.6,1.4,stone,4,5.3,-15.2);box(1.6,.9,.1,M({color:0x220800,emissive:0xff7a20}),4,5.1,-14.45);
const logo=tex(256,256,g=>{g.fillStyle='#f0b93c';g.textAlign='center';g.font='900 58px system-ui';g.fillText('MYCOURT',128,148,250)});
flat(logo,2,2,4,8.4,-13.6);
box(30,.35,2.6,beam,0,4.35,-14.9);box(30,.14,.18,beam,0,5.55,-13.65);for(let x=-14.8;x<15;x+=.55)box(.09,1.1,.09,beam,x,5,-13.65);
for(const x of[-14.8,-7,1,11,14.8])box(.45,4.4,.45,beam,x,2.2,-13.7);
// lounge: TV, small sign, sectional facing away from court
flat(tex(256,144,g=>{const s=g.createLinearGradient(0,0,256,144);s.addColorStop(0,'#cfe6ff');s.addColorStop(1,'#5b7896');g.fillStyle=s;g.fillRect(0,0,256,144);g.fillStyle='#a33';g.fillRect(60,70,130,34)}),3,1.7,-3,2.4,-15.9);
box(3.2,1.9,.08,black,-3,2.4,-15.98);flat(logo,.8,.8,-3,3.75,-15.9).material.color.set('#f44');
const sofa=col('#8a8276');box(5,.55,1.3,sofa,-3,.45,-14.3);box(5,.75,.35,sofa,-3,1,-13.7);box(1.3,.55,1.8,sofa,-5.8,.45,-15);for(let i=-2;i<=2;i++)box(.92,.18,.9,col('#a39b8d'),-3+i*.98,.8,-14.4);
// stone bar, stools, lit cubbies with shoes and trophies
box(8,1.4,.9,stone,8,.7,-14);box(8.3,.14,1.15,beam,8,1.47,-14);
for(let x=5;x<12;x+=1.5){cyl(.3,.3,.14,black,x,1,-12.9);cyl(.05,.05,1,black,x,.5,-12.9);cyl(.3,.34,.05,black,x,.03,-12.9)}
for(let r=0;r<4;r++){box(8,.07,.55,beam,8,1.75+r*.6,-15.7);box(7.9,.04,.04,M({emissive:0xffb060}),8,2.29+r*.6,-15.5);for(let i=0;i<9;i++){const x=4.4+i*.9,y=1.8+r*.6;box(.06,.55,.55,beam,x-.45,y+.27,-15.7);if((i+r)%4==0){cyl(.14,.05,.25,gold,x,y+.2,-15.6);cyl(.1,.1,.06,gold,x,y+.04,-15.6)}else{const c=col(`hsl(${i*47+r*90},70%,50%)`);box(.55,.12,.25,white,x,y+.09,-15.55);box(.4,.18,.22,c,x-.07,y+.23,-15.55)}}}
box(1.8,3.4,.15,beam,13.5,1.7,-15.95);ball(.08,gold,12.9,1.6,-15.8);
// ball rack on the right baseline, cooler by the doors
for(const x of[8,11.2])for(const z of[-11.4,-10.6])box(.1,1.6,.1,black,x,.8,z);
for(const y of[.55,1.35]){for(const z of[-11.4,-10.6])box(3.3,.08,.08,black,9.6,y,z);for(let i=0;i<5;i++)ball(.32,bmat,8.4+i*.6,y+.33,-11)}
flat(tex(512,160,g=>{g.fillStyle='#14161a';g.fillRect(0,0,512,160);g.fillStyle='#e02a24';g.textAlign='center';g.font='900 70px system-ui';g.fillText('MYCOURT',256,105)}),3.1,.8,9.6,.95,-10.52);
box(.9,.55,.6,red,-13.6,.28,-12.6);box(.94,.14,.64,white,-13.6,.62,-12.6);
// hanging hoop: truss from the roof, no stanchion
const hz=-10.8;
for(const x of[-1.1,1.1]){bar([x,12.4,hz-.3],[x,4.3,hz-.3],.12,black);bar([x,12.4,hz-4],[x,6,hz-.3],.09,black)}
for(let y=5.8;y<12;y+=1.6){bar([-1.1,y,hz-.3],[1.1,y,hz-.3],.07,black);bar([-1.1,y,hz-.3],[1.1,y+1.6,hz-.3],.05,black)}
// lights
for(const[x,z]of[[-6,-8],[6,-8],[-6,5],[6,5]]){cyl(.02,.02,2.4,black,x,9.6,z);cyl(.2,.7,.55,black,x,8.3,z);cyl(.5,.5,.04,new THREE.MeshBasicMaterial({color:0xfff2dc}),x,8.02,z);}
let prog,batches;
const turn=(p,a,t)=>{const c=Math.cos(t),s=Math.sin(t),i=(a+1)%3,j=(a+2)%3,q=p.slice();q[i]=c*p[i]-s*p[j];q[j]=s*p[i]+c*p[j];return q};
function place(m,p){if(m.dir){const n=v=>{const l=Math.hypot(...v)||1;return v.map(a=>a/l)},z=n(m.dir),x=n([z[2],0,-z[0]]),y=[z[1]*x[2]-z[2]*x[1],z[2]*x[0]-z[0]*x[2],z[0]*x[1]-z[1]*x[0]];return[0,1,2].map(i=>x[i]*p[0]+y[i]*p[1]+z[i]*p[2])}
 const r=m.rotation,a=[r.x,r.y,r.z];for(const c of(r.order=='ZXY'?'YXZ':'ZYX')){const i='XYZ'.indexOf(c);p=turn(p,i,a[i])}return p}
function build(){const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,'#version 300 es\nprecision highp float;'+src);gl.compileShader(s);gl.attachShader(prog,s)};prog=gl.createProgram();
 sh(gl.VERTEX_SHADER,'in vec3 p;in vec2 u;uniform mat4 VP;out vec3 w;out vec2 v;void main(){w=p;v=u;gl_Position=VP*vec4(p,1.);}');
 sh(gl.FRAGMENT_SHADER,`in vec3 w;in vec2 v;uniform sampler2D t;uniform vec3 c,eye;uniform float unlit;out vec4 o;void main(){vec4 s=texture(t,v);if(s.a<.5)discard;vec3 b=pow(s.rgb,vec3(2.2))*c;
 if(unlit<.5){vec3 n=normalize(cross(dFdx(w),dFdy(w)));if(dot(n,eye-w)<0.)n=-n;vec3 l=mix(vec3(.45,.32,.24),vec3(1.,.87,.72),n.y*.5+.5)+vec3(.85,.91,1.)*max(dot(n,normalize(vec3(.8,.5,.15))),0.)*.45;
 for(int i=0;i<4;i++){vec3 d=vec3(i<2?-4.6:4.6,5.6,i%2==0?-4.3:5.6)-w;l+=vec3(1.,.87,.72)*max(dot(n,normalize(d)),0.)*11./(8.+dot(d,d));}b*=l;}o=vec4(pow(b,vec3(1./2.05)),0.);}`);
 gl.linkProgram(prog);const textures=new Map(),white=document.createElement('canvas');white.width=white.height=4;const w=white.getContext('2d');w.fillStyle='#fff';w.fillRect(0,0,4,4);
 const tx=c=>{if(!textures.has(c)){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);textures.set(c,t)}return textures.get(c)};
 const groups=new Map();for(const m of list){const M_=m.material,map=M_.map,side=Math.abs(m.position.x)>14.5?Math.sign(m.position.x):0,key=[M_.color.rgb,!!M_.unlit,side,map?[map.repeat.x,map.repeat.y,map.image.id||=Math.random()+'x']:0].join();
  let g=groups.get(key);if(!g)groups.set(key,g={data:[],side,c:M_.color.rgb,unlit:M_.unlit?1:0,tex:tx(map?map.image:white)});
  for(const[p,u]of m.geometry.v){const q=place(m,p),r=map?map.repeat:{x:1,y:1},f=map?map.offset:{x:0,y:0};g.data.push((q[0]+m.position.x)*K,(q[1]+m.position.y)*K,(q[2]+m.position.z)*K+TZ,u[0]*r.x+f.x,1-(u[1]*r.y+f.y))}}
 batches=[...groups.values()].map(g=>{g.vao=gl.createVertexArray();gl.bindVertexArray(g.vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g.data),gl.STATIC_DRAW);
  for(const[n,s,o]of[['p',3,0],['u',2,12]]){const l=gl.getAttribLocation(prog,n);gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,s,gl.FLOAT,false,20,o)}g.n=g.data.length/5;return g})}
return{boxes(){return list.map(m=>{const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const[p]of m.geometry.v){const q=place(m,p);[q[0]+m.position.x,q[1]+m.position.y,q[2]+m.position.z].forEach((v,i)=>{v=v*K+(i==2?TZ:0);lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v)})}return{lo,hi}})},draw(VP,eye){const P=n=>gl.getParameter(n),was=[P(gl.CURRENT_PROGRAM),P(gl.VERTEX_ARRAY_BINDING),P(gl.ARRAY_BUFFER_BINDING),P(gl.ACTIVE_TEXTURE)];gl.activeTexture(gl.TEXTURE0);const tex=P(gl.TEXTURE_BINDING_2D),cull=gl.isEnabled(gl.CULL_FACE),flip=P(gl.UNPACK_FLIP_Y_WEBGL);gl.disable(gl.CULL_FACE);
 if(!batches)build();gl.useProgram(prog);const U=n=>gl.getUniformLocation(prog,n);gl.uniformMatrix4fv(U('VP'),false,VP);gl.uniform3fv(U('eye'),eye);gl.uniform1i(U('t'),0);
 for(const g of batches){if(g.side&&eye[0]*g.side>11)continue;gl.bindVertexArray(g.vao);gl.bindTexture(gl.TEXTURE_2D,g.tex);gl.uniform3fv(U('c'),g.c);gl.uniform1f(U('unlit'),g.unlit);gl.drawArrays(gl.TRIANGLES,0,g.n)}
 gl.bindTexture(gl.TEXTURE_2D,tex);gl.activeTexture(was[3]);gl.useProgram(was[0]);gl.bindVertexArray(was[1]);gl.bindBuffer(gl.ARRAY_BUFFER,was[2]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,flip);if(cull)gl.enable(gl.CULL_FACE)}}})();

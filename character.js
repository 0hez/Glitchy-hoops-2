'use strict';
// Skinned, morphable character with modular clothing. Model space: +z forward, +x = player's LEFT.
// Bones: 0 pelvis, 1 chest, 2 head, 3-5 right arm, 6-8 left arm, 9-11 right leg, 12-14 left leg
const REGION={head:0,neck:1,torsoUp:2,torsoLow:3,shoulder:4,upperR:5,foreR:6,hand:7,hips:8,thigh:9,shin:10,foot:11,upperL:12,foreL:13,knee:14};
const maskOf=(...n)=>n.reduce((m,k)=>m|1<<REGION[k],0);
function dimensions(b){
 const k=b.heightCm/193,w=b.wingspanCm/203,pelvis=.07+.917*k,spine=.54*k,top=pelvis+spine;
 const d={k,w,sw:b.shoulder,pelvis,spine,top,waist:.14*k,legU:.47*k,legL:.47*k,ankle:.08,upper:.33*w,fore:.30*w,
  shoulderX:.215*k*b.shoulder,hipX:.105*k,head:top+.255*k,
  // morph weights: body mass relative to height, and muscle definition
  fat:clamp((b.weightKg/(k*k)-95)/34,-.75,1),muscle:b.muscle-.4};
 d.reach=top-.05+d.upper+d.fore+.17;return d}
function meshBuilder(){
 const F=29,v=[],ix=[];
 return{v,ix,
  vert(p,o){const i=v.length/F,z=[0,0,0];v.push(...p,0,0,0,o.skin[0],o.skin[1],o.skin[2],o.reg,o.zone||0,...(o.muscle||z),...(o.fat||z),...(o.jaw||z),...(o.nose||z),...(o.brow||z),...(o.cheek||z));return i},
  // face normals, oriented away from the supplied inside point of each vertex
  finish(inside){const n=v.length/F,N=new Float32Array(n*3),at=i=>[v[i*F],v[i*F+1],v[i*F+2]];
   for(let t=0;t<ix.length;t+=3){const[a,b,c]=[ix[t],ix[t+1],ix[t+2]],A=at(a);let f=cross(sub(at(b),A),sub(at(c),A));
    if(dot(f,sub(A,inside[a]))+dot(f,sub(at(b),inside[b]))+dot(f,sub(at(c),inside[c]))<0)f=mul(f,-1);
    for(const i of[a,b,c])for(let j=0;j<3;j++)N[i*3+j]+=f[j]}
   for(let i=0;i<n;i++){const u=norm([N[i*3],N[i*3+1],N[i*3+2]]);v.splice(i*F+3,3,...u)}
   return{v,ix}}}}
const topTwo=w=>{const e=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,2),a=e[0],b=e[1]||e[0],s=a[1]+(e[1]?b[1]:0);return[+a[0],+b[0],e[1]?a[1]/s:1]};
// A "part" is a list of control rings {s,c,rx,rz,w:{bone:weight},m,f}. sample() interpolates it at s.
function sample(part,s){let i=1;while(i<part.length-1&&s>part[i].s)i++;const a=part[i-1],b=part[i],t=clamp((s-a.s)/(b.s-a.s),0,1),w={};
 for(const[k,x]of Object.entries(a.w))w[k]=(w[k]||0)+x*(1-t);for(const[k,x]of Object.entries(b.w))w[k]=(w[k]||0)+x*t;
 return{c:mix3(a.c,b.c,t),rx:mix(a.rx,b.rx,t),rz:mix(a.rz,b.rz,t),m:mix(a.m||0,b.m||0,t),f:mix(a.f||0,b.f||0,t),w}}
// Sweep rings along a part. Garments reuse the body's rings + weights, so they deform identically.
function loft(B,inside,part,o){
 const{s0=part[0].s,s1=part[part.length-1].s,rings=16,seg=16,t=0,flare=0,reg,zone=0,axis='y',capA=false,capB=false}=o,first=[];
 for(let j=0;j<=rings;j++){const u=j/rings,s=mix(s0,s1,u),q=sample(part,s),skin=topTwo(q.w),ring=[];
  const extra=t+flare*u,sc=o.scale?o.scale(u):1;
  for(let i=0;i<seg;i++){const a=i/seg*2*PI,ca=cos(a),sa=sin(a),
    rad=axis=='y'?[ca,0,sa]:[ca,sa,0],r=axis=='y'?[(q.rx*sc+extra)*ca,0,(q.rz*sc+extra)*sa]:[(q.rx*sc+extra)*ca,(q.rz*sc+extra)*sa,0];
   const p=add(q.c,r),z=typeof zone=='function'?zone(u,a,s):zone;
   const id=B.vert(p,{skin,reg:typeof reg=='function'?reg(s):reg,zone:z,muscle:mul(rad,q.rx*q.m),fat:mul(rad,q.rx*q.f)});inside[id]=q.c;ring.push(id)}
  first.push(ring)}
 for(let j=0;j<rings;j++)for(let i=0;i<seg;i++){const a=first[j][i],b=first[j][(i+1)%seg],c=first[j+1][i],d=first[j+1][(i+1)%seg];B.ix.push(a,c,b,b,c,d)}
 for(const[on,j,dir]of[[capA,0,-1],[capB,rings,1]])if(on){const q=sample(part,j?s1:s0),skin=topTwo(q.w),ax=axis=='y'?[0,1,0]:[0,0,1],sdir=sign1(part[part.length-1].c,part[0].c,axis)*dir;
  const id=B.vert(add(q.c,ax,sdir*.012),{skin,reg:typeof reg=='function'?reg(j?s1:s0):reg,zone:typeof zone=='function'?zone(j/rings,0,j?s1:s0):zone});inside[id]=add(q.c,ax,-sdir*.1);
  for(let i=0;i<seg;i++)B.ix.push(id,first[j][i],first[j][(i+1)%seg])}}
const sign1=(end,start,axis)=>((axis=='y'?end[1]-start[1]:end[2]-start[2])<0?-1:1);
function bodyParts(D){
 const{k,sw,pelvis:P,top}=D,ring=(s,y,rx,rz,w,m=0,f=0,cz=0)=>({s,c:[0,y,cz],rx,rz,w,m,f});
 const torso=[ring(0,P-.11,.075,.06,{0:1}),ring(.08,P-.05,.158,.108,{0:1},0,.12),ring(.2,P+.04,.152,.102,{0:1},0,.2),
  ring(.32,P+.14*k,.136,.094,{0:.5,1:.5},.02,.34,.006),ring(.45,P+.24*k,.146,.1,{1:1},.06,.26,.008),
  ring(.62,P+.36*k,.172*mix(1,sw,.6),.118,{1:1},.16,.12,.008),ring(.76,P+.45*k,.19*sw,.112,{1:1},.14,.08),
  ring(.87,top-.03,.188*sw,.09,{1:1},.12,.06),ring(.94,top+.02,.115*sw,.074,{1:1},.2,.06,-.008),ring(1,top+.055,.06,.06,{1:.6,2:.4},.1,.04)];
 const limbs={};
 for(const s of[1,-1]){const mx=-s,a=s>0?3:6,l=s>0?9:12;
  const sh=[mx*D.shoulderX,top-.055,0],dir=norm([mx*.17,-1,0]),el=add(sh,dir,D.upper),wr=add(el,dir,D.fore);
  const arm=(u,r,w,m=0,f=0)=>({s:u,c:u<0?add(sh,dir,u*.5):u<=.5?mix3(sh,el,u*2):mix3(el,wr,u*2-1),rx:r,rz:r*.96,w,m,f});
  limbs[s]={sh,el,wr,dir,
   arm:[arm(-.08,.028,{1:.55,[a]:.45}),arm(0,.064,{1:.3,[a]:.7},.2,.08),arm(.09,.07,{[a]:1},.24,.1),arm(.25,.056,{[a]:1},.3,.16),arm(.41,.045,{[a]:.9,[a+1]:.1},.08,.1),
    arm(.5,.041,{[a]:.5,[a+1]:.5},0,.06),arm(.6,.047,{[a]:.08,[a+1]:.92},.2,.1),arm(.76,.037,{[a+1]:1},.14,.08),arm(.93,.027,{[a+1]:.8,[a+2]:.2}),arm(1,.026,{[a+1]:.5,[a+2]:.5})]};
  const hip=[mx*D.hipX,P-.03,0],kn=[mx*D.hipX*1.04,P-.03-D.legU,.004],an=[mx*D.hipX*1.08,P-.03-D.legU-D.legL,0];
  const leg=(u,r,w,m=0,f=0,cz=0)=>({s:u,c:add(u<=.5?mix3(hip,kn,u*2):mix3(kn,an,u*2-1),[0,0,cz]),rx:r,rz:r*1.03,w,m,f});
  Object.assign(limbs[s],{hip,kn,an,leg:[leg(0,.086,{0:.55,[l]:.45},.06,.14),leg(.1,.09,{0:.15,[l]:.85},.12,.22),leg(.28,.076,{[l]:1},.2,.2,.004),leg(.43,.056,{[l]:.9,[l+1]:.1},.08,.08),
    leg(.5,.052,{[l]:.5,[l+1]:.5},0,.05),leg(.6,.059,{[l]:.08,[l+1]:.92},.2,.1,-.012),leg(.74,.049,{[l+1]:1},.18,.08,-.008),leg(.91,.031,{[l+1]:1}),leg(1,.034,{[l+1]:.6,[l+2]:.4})],
   foot:[[0,-.075,.034,.03,-.028],[.12,-.055,.048,.047,-.02],[.45,.02,.051,.042,-.028],[.75,.11,.055,.029,-.043],[.94,.17,.047,.022,-.05],[1,.19,.02,.012,-.052]].map(([u,z,rx,ry,dy])=>({s:u,c:[an[0],an[1]+dy,z],rx,rz:ry,w:{[l+2]:1}}))})}
 return{torso,limbs}}
const armReg=s=>u=>u<.13?REGION.shoulder:u<.5?(s>0?REGION.upperR:REGION.upperL):u<.9?(s>0?REGION.foreR:REGION.foreL):REGION.hand;
const legReg=u=>u<.1?REGION.hips:u<.42?REGION.thigh:u<.56?REGION.knee:REGION.shin;
// Blob = small ellipsoid used for face details, ears, hair tufts and the hood
function blob(B,inside,c,r,o,n=10){const part=[];for(let j=0;j<=6;j++){const a=-PI/2+PI*j/6,q=max(.04,cos(a));part.push({s:j/6,c:[c[0],c[1]+sin(a)*r[1],c[2]],rx:r[0]*q,rz:r[2]*q,w:o.w})}loft(B,inside,part,{rings:6,seg:n,reg:o.reg,zone:o.zone})}
function headMesh(D){
 const B=meshBuilder(),inside=[],H=D.head,w={2:1},R=REGION.head;
 const prof=[[-.135,.022,.028,.048],[-.115,.052,.06,.033],[-.085,.072,.082,.02],[-.045,.086,.097,.008],[0,.095,.108,0],[.045,.099,.111,-.004],[.085,.088,.1,-.008],[.115,.064,.073,-.008],[.132,.022,.026,-.008]];
 const part=prof.map(([y,rx,rz,cz],i)=>({s:i/(prof.length-1),c:[0,H+y,cz],rx,rz,w}));
 loft(B,inside,part,{rings:22,seg:28,reg:R,capA:true,capB:true});
 // face morph targets, applied to the skull verts by position
 for(let i=0;i<B.v.length/29;i++){const o=i*29,x=B.v[o],y=B.v[o+1]-H,z=B.v[o+2],front=clamp(z/.09,0,1),g=(cy,s)=>Math.exp(-((y-cy)**2)/(s*s));
  B.v.splice(o+17,12, x*.3*g(-.09,.045),0,0, 0,0,0, 0,0,.018*front*g(.035,.022), Math.sign(x)*.02*g(-.03,.035)*front,0,.008*g(-.03,.035)*front*min(1,abs(x)*20))}
 const nose=(u,y,z,rx,rz)=>({s:u,c:[0,H+y,z],rx,rz,w});
 const n0=B.v.length/29;loft(B,inside,[nose(0,.03,.098,.008,.008),nose(.6,-.012,.11,.012,.014),nose(1,-.035,.105,.019,.013)],{rings:6,seg:10,reg:R,capB:true});
 for(let i=n0;i<B.v.length/29;i++){const o=i*29;B.v.splice(o+20,3,(B.v[o])*.35,0,max(0,H+.02-B.v[o+1])*.4)}
 for(const s of[-1,1]){blob(B,inside,[s*.036,H+.012,.096],[.016,.009,.008],{w,reg:R,zone:1},8);blob(B,inside,[s*.035,H+.012,.103],[.0062,.0064,.003],{w,reg:R,zone:2},8);
  blob(B,inside,[s*.037,H+.033,.102],[.024,.0042,.006],{w,reg:R,zone:2},8);blob(B,inside,[s*.098,H-.004,-.006],[.012,.028,.018],{w,reg:R},10)}
 blob(B,inside,[0,H-.064,.09],[.027,.0085,.011],{w,reg:R,zone:3},10);
 return B.finish(inside)}
function hairMesh(D,style){
 const B=meshBuilder(),inside=[],H=D.head,w={2:1},reg=REGION.head;if(!style)return null;
 const cap=(rows,o={})=>{const part=rows.map(([y,rx,rz,cz],i)=>({s:i/(rows.length-1),c:[0,H+y,cz],rx,rz,w}));loft(B,inside,part,{rings:12,seg:28,reg,capB:true,...o})};
 const base=[[.052,.103,.108,-.012],[.085,.093,.104,-.012],[.117,.067,.078,-.01],[.14,.02,.025,-.008]];
 cap([[-.03,.09,.07,-.045],[.02,.101,.094,-.026],...base]);
 if(style==2)for(let j=0;j<5;j++){const el=.15+j*.34,n=max(1,12-j*2.4|0);for(let i=0;i<n;i++){const a=i/n*2*PI+j,x=cos(a)*cos(el)*.105,z=sin(a)*cos(el)*.11-.022;if(z>.06&&el<.5)continue;blob(B,inside,[x,H+.055+sin(el)*.11,z],[.05,.048,.05],{w,reg},8)}}
 if(style==3)cap([[.08,.094,.104,-.012],[.15,.092,.1,-.014],[.215,.097,.104,-.016],[.222,.02,.02,-.016]]);
 if(style==4)for(let i=0;i<26;i++){const a=PI*.12+i/25*PI*1.76-PI/2*1.0,an=a+PI,x=sin(an)*.098,z=-cos(an)*.09-.02;if(z>.045)continue;
  const l=.11+((i*7)%5)*.012;loft(B,inside,[{s:0,c:[x*.8,H+.11,z*.8-.004],rx:.013,rz:.013,w},{s:.4,c:[x*1.13,H+.06,z*1.14],rx:.012,rz:.012,w},{s:1,c:[x*1.18,H+.06-l,z*1.2],rx:.007,rz:.007,w}],{rings:8,seg:6,reg,capB:true})}
 return B.finish(inside)}
function bodyMesh(D){
 const B=meshBuilder(),inside=[],{torso,limbs}=bodyParts(D),T=D.top;
 loft(B,inside,torso,{rings:30,seg:24,reg:s=>s<.24?REGION.hips:s<.45?REGION.torsoLow:s<.9?REGION.torsoUp:REGION.neck,capA:true});
 const neck=[[T+.02,.072],[T+.085,.061],[T+.16,.06]].map(([y,r],i)=>({s:i/2,c:[0,y,i*.008-.01],rx:r,rz:r,w:i==2?{2:1}:i?{1:.35,2:.65}:{1:1},m:.2}));
 loft(B,inside,neck,{rings:6,reg:REGION.neck});
 for(const s of[1,-1]){const L=limbs[s],a=s>0?3:6,w={[a+2]:1};
  loft(B,inside,L.arm,{rings:34,reg:armReg(s),capA:true});loft(B,inside,L.leg,{rings:34,seg:18,reg:legReg,capA:true});
  loft(B,inside,L.foot,{axis:'z',rings:10,reg:REGION.foot,capA:true,capB:true});
  // hand: palm, four curled fingers, thumb. Palm faces the thigh in bind pose.
  const d=L.dir,inward=[s,0,0],at=(f,z,n)=>add(add(add(L.wr,d,f),[0,0,z]),inward,n),seg=(u,p,rx,rz)=>({s:u,c:p,rx,rz,w});
  loft(B,inside,[seg(0,at(-.008,0,0),.02,.026),seg(.35,at(.035,.004,0),.019,.043),seg(1,at(.092,0,0),.012,.042)],{rings:8,seg:12,reg:REGION.hand,capA:true,capB:true});
  [[.03,.07],[.01,.083],[-.011,.078],[-.031,.06]].forEach(([z,l])=>loft(B,inside,[seg(0,at(.085,z,0),.0105,.0105),seg(.55,at(.085+l*.6,z*1.1,.006),.0092,.0092),seg(1,at(.085+l,z*1.18,.02),.0072,.0072)],{rings:6,seg:8,reg:REGION.hand,capB:true}));
  loft(B,inside,[seg(0,at(.02,.027,.004),.017,.017),seg(.5,at(.055,.058,.012),.012,.012),seg(1,at(.09,.068,.02),.008,.008)],{rings:6,seg:8,reg:REGION.hand,capB:true})}
 return B.finish(inside)}
// Each builder returns {mesh, hide}. hide = body regions this garment covers.
function garment(D,slot,id){
 const B=meshBuilder(),inside=[],{torso,limbs}=bodyParts(D),P=D.pelvis,T=D.top;let hide=0;
 const trim=(u,a,edge=.05)=>u<edge||u>1-edge?1:abs(cos(a))>.975?2:0;
 const arms=(o)=>{for(const s of[1,-1])loft(B,inside,limbs[s].arm,{reg:armReg(s),...o})},legs=o=>{for(const s of[1,-1])loft(B,inside,limbs[s].leg,{reg:legReg,seg:18,...o})};
 if(slot=='top'){
  if(id=='tank'){loft(B,inside,torso,{s0:.17,s1:.905,t:.012,rings:26,seg:28,reg:2,zone:(u,a)=>trim(u,a,.045),scale:u=>1-max(0,u-.74)*.55});hide=maskOf('torsoUp','torsoLow')}
  if(id=='tee'){loft(B,inside,torso,{s0:.14,s1:.945,t:.016,rings:26,seg:28,reg:2,zone:(u,a)=>trim(u,a,.035)});arms({s0:-.07,s1:.34,t:.015,rings:14,zone:u=>u>.9?1:0});hide=maskOf('torsoUp','torsoLow','shoulder')}
  if(id=='hoodie'){loft(B,inside,torso,{s0:.09,s1:.955,t:.032,rings:26,seg:28,reg:2,zone:(u,a)=>u<.08?1:u<.34&&sin(a)>.82?2:0});arms({s0:-.07,s1:.955,t:.022,rings:30,zone:u=>u>.93?1:0});
   blob(B,inside,[0,T-.015,-.11],[.115,.09,.065],{w:{1:1},reg:2,zone:0},16);
   for(const s of[-1,1])loft(B,inside,[{s:0,c:[s*.028,T-.01,.12],rx:.005,rz:.005,w:{1:1}},{s:1,c:[s*.036,P+.3*D.k,.152],rx:.005,rz:.005,w:{1:1}}],{rings:6,seg:6,reg:2,zone:2,capB:true});
   hide=maskOf('torsoUp','torsoLow','shoulder','upperR','upperL','foreR','foreL')}}
 if(slot=='bottom'){
  loft(B,inside,torso,{s0:.01,s1:.3,t:.019,rings:10,seg:28,reg:8,zone:u=>u>.86?1:0,capA:true});
  const stripe=(u,a)=>abs(cos(a))>.96?1:u>.95?2:0;
  if(id=='joggers'){legs({s0:0,s1:.945,t:.022,rings:34,zone:(u,a)=>u>.93?2:abs(cos(a))>.975?1:0});hide=maskOf('hips','thigh','knee','shin')}
  else{legs({s0:0,s1:.455,t:.018,flare:.017,rings:18,zone:stripe});hide=maskOf('hips','thigh');
   if(id=='tights'){legs({s0:.34,s1:.9,t:.005,rings:22,zone:1});hide|=maskOf('knee','shin')}}}
 if(slot=='shoes'){const high=id=='high';
  for(const s of[1,-1]){const L=limbs[s];
   loft(B,inside,L.foot,{axis:'z',t:id=='runner'?.011:.014,rings:18,seg:20,reg:11,capA:true,capB:true,zone:(u,a)=>sin(a)<-.45?1:(u<.16||(u>.82&&id!='runner'))?2:(u>.3&&u<.62&&sin(a)>.82)?2:(id=='low'&&u>.3&&u<.75&&abs(sin(a)+.05)<.17)?1:0});
   loft(B,inside,L.leg,{s0:high?.86:.935,s1:1,t:.015,rings:8,reg:legReg,zone:u=>u<.22?2:0})}
  hide=maskOf('foot')}
 if(slot=='socks')legs({s0:.8,s1:1,t:.0055,rings:8,zone:u=>u<.2?1:0});
 if(slot=='sleeve'&&id!='none'){const s=id=='right'?1:-1;loft(B,inside,limbs[s].arm,{s0:.22,s1:.935,t:.0045,rings:30,reg:armReg(s),zone:u=>u<.05||u>.95?1:0});hide=maskOf(s>0?'foreR':'foreL')}
 if(slot=='head'&&id=='band'){const H=D.head;loft(B,inside,[{s:0,c:[0,H+.046,-.008],rx:.107,rz:.117,w:{2:1}},{s:1,c:[0,H+.079,-.011],rx:.098,rz:.111,w:{2:1}}],{rings:3,seg:32,reg:0,zone:(u,a)=>u>.3&&u<.7?1:0})}
 return{mesh:B.ix.length?B.finish(inside):null,hide}}
// One program for skin and every fabric; colorways are uniforms, never extra materials.
const skinProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;layout(location=2)in vec3 sk;layout(location=3)in vec2 meta;
layout(location=4)in vec3 mm;layout(location=5)in vec3 mf;layout(location=6)in vec3 f0;layout(location=7)in vec3 f1;layout(location=8)in vec3 f2;layout(location=9)in vec3 f3;
uniform mat4 VP,bones[15];uniform vec2 body;uniform vec4 face;out vec3 p,n,b,bn;flat out int reg,zone;
void main(){vec3 q=a+mm*body.x+mf*body.y+f0*face.x+f1*face.y+f2*face.z+f3*face.w;
mat4 m=bones[int(sk.x)]*sk.z+bones[int(sk.y)]*(1.-sk.z);p=(m*vec4(q,1)).xyz;n=mat3(m)*nn;b=a;bn=nn;reg=int(meta.x+.5);zone=int(meta.y+.5);gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n,b,bn;flat in int reg,zone;out vec4 o;uniform int hide;uniform vec3 colA,colB,colC;uniform float fabric,kind,decal,decalTop;uniform sampler2D names;
void main(){if(((hide>>reg)&1)==1)discard;
vec3 N=normalize(n);if(!gl_FrontFacing&&dot(N,eye-p)<0.)N=-N;
vec3 c=zone==0?colA:zone==1?colB:colC;float rough=.62,spec=.028;
if(kind<.5){if(zone==1)c=vec3(.82);else if(zone==2)c=colB;else if(zone==3)c=colA*vec3(.82,.55,.55);else c=colA*(.95+.1*no(b.xy*90.+b.z*50.));rough=.55;}
else if(kind<1.5){float g=1.;
 if(fabric<.5)g=.9+.18*no(vec2(b.x+b.z,b.y)*260.);
 else if(fabric<1.5){vec2 h=fract(vec2(b.x+b.z,b.y)*95.)-.5;g=1.08-.3*smoothstep(.34,.18,length(h));}
 else if(fabric<2.5){rough=.08;spec=.16;}
 else g=.82+.3*step(.5,fract((b.y*1.6+abs(fract((b.x+b.z)*38.)-.5)*.04)*75.));
 c*=g;
 if(decal>.5&&zone==0){float back=step(bn.z,-.45),front=step(.6,bn.z);vec2 u=vec2(.5+(front>.5?b.x:-b.x)/.27,(decalTop-b.y)/.3);
  if((back+front)>.5&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=mix(c,colB,texture(names,vec2(u.x*.5+(front>.5?.5:0.),u.y)).a);}}
else{rough=.85;c*=.7+.6*no(vec2(b.x*170.+b.z*90.,b.y*200.));}
vec3 V=normalize(eye-p);vec3 col=shade(c,N,p,rough,spec)+c*max(dot(N,V),0.)*.3+vec3(1.,.55,.3)*pow(1.-max(dot(N,V),0.),3.)*.12;
o=vec4(col,0);}`);
function upload(m){if(!m)return null;const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
 [3,3,3,2,3,3,3,3,3,3].reduce((off,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,116,off*4);return off+n},0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.ix),gl.STATIC_DRAW);gl.bindVertexArray(null);
 return{vao,count:m.ix.length,free(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}}}
function createCharacter(){
 const nameCanvas=document.createElement('canvas');nameCanvas.width=512;nameCanvas.height=256;
 gl.activeTexture(gl.TEXTURE4);const nameTex=tex(gl.TEXTURE_2D,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);
 let parts=[],P=null,D=null,hide=0;
 return{get dims(){return D},get hide(){return hide},get triangles(){return parts.reduce((s,q)=>s+q.gpu.count/3,0)},get drawCalls(){return parts.length},
  build(p){P=p;D=dimensions(p.body);for(const q of parts)q.gpu.free();parts=[];hide=0;
   const push=(m,info)=>{const gpu=upload(m);if(gpu)parts.push({gpu,...info})};
   push(bodyMesh(D),{kind:0,body:true});push(headMesh(D),{kind:0});push(hairMesh(D,p.look.hair),{kind:2,hair:true});
   for(const slot of['socks','bottom','top','shoes','sleeve','head']){const id=p.equipped[slot];if(id=='none')continue;const g=garment(D,slot,id);hide|=g.hide;push(g.mesh,{kind:1,id,decal:slot=='top'&&id!='hoodie'?1:slot=='top'?.99:0})}
   this.paintNames()},
  paintNames(){const x=nameCanvas.getContext('2d');x.clearRect(0,0,512,256);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const f=s=>`900 ${s}px "Big Shoulders Display",Impact,sans-serif`;
   x.font=f(46);x.fillText(P.name,128,42,236);x.font=f(150);x.fillText(P.number,128,156);x.font=f(120);x.fillText(P.number,384,120);
   gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,nameTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,nameCanvas);gl.activeTexture(gl.TEXTURE0)},
  draw(cam,bones,tint){skinProg.use({VP:cam.VP,eye:cam.eye,body:[D.muscle,D.fat],face:DATA.face.map(k=>P.face[k]),decalTop:D.pelvis+.47*D.k});
   gl.uniformMatrix4fv(skinProg.loc('bones[0]'),false,bones);gl.uniform1i(skinProg.loc('names'),4);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,nameTex);gl.activeTexture(gl.TEXTURE0);
   for(const q of parts){let c;
    if(q.kind==0){const s=hex(P.look.skin);c=[s,hex(P.look.hairColor),s]}else if(q.kind==2){const h=hex(P.look.hairColor);c=[h,h,h]}
    else c=(tint?.[q.id]||P.colors[q.id]).map(hex);
    skinProg.use({colA:c[0],colB:c[1],colC:c[2],fabric:q.kind==1?P.fabrics[q.id]:0,kind:q.kind,decal:q.decal?1:0});
    gl.uniform1i(skinProg.loc('hide'),q.body?hide:0);gl.bindVertexArray(q.gpu.vao);gl.drawElements(gl.TRIANGLES,q.gpu.count,gl.UNSIGNED_SHORT,0)}
   gl.bindVertexArray(null)}}}
// ---------- Skeleton: turn a pose into 15 skinning matrices
function basis(yaw){return[[cos(yaw),0,-sin(yaw)],[0,1,0],[sin(yaw),0,cos(yaw)]]}
const actorRight=yaw=>[-cos(yaw),0,sin(yaw)],actorFwd=yaw=>[sin(yaw),0,cos(yaw)];
const toWorld=(a,l)=>add(add([a.x,l[1],a.z],actorRight(a.yaw),l[0]),actorFwd(a.yaw),l[2]);
function solveSkeleton(D,q){
 const out=new Float32Array(240),J={},Y=basis(q.yaw),X=[1,0,0],Z=[0,0,1],Yv=[0,1,0];
 const set=(i,R,cur,bind)=>{const t=sub(cur,rot(R,bind));out.set([...R[0],0,...R[1],0,...R[2],0,...t,1],i*16)};
 const P=D.pelvis,{limbs}=D.parts||(D.parts=bodyParts(D));
 const Rp=mmul(Y,mmul(axisAngle(X,q.lean*.35),axisAngle(Z,q.roll*.3)));
 const Rc=mmul(Y,mmul(axisAngle(Yv,q.twist),mmul(axisAngle(X,q.lean),axisAngle(Z,q.roll))));
 const pelvis=toWorld(q,[q.shift,P-q.hip+q.jump,q.fz]),pb=[0,P,0],wb=[0,P+D.waist,0],waist=add(pelvis,rot(Rp,sub(wb,pb)));
 set(0,Rp,pelvis,pb);set(1,Rc,waist,wb);
 const onChest=b=>add(waist,rot(Rc,sub(b,wb)));
 const hb=[0,D.top+.06,0],neck=onChest(hb),Rh=mmul(Rc,mmul(axisAngle(Yv,q.headYaw),axisAngle(X,q.headPitch-q.lean*.65)));
 set(2,Rh,neck,hb);J.pelvis=pelvis;J.neck=neck;J.head=add(neck,rot(Rh,[0,D.head-D.top-.06,0]));J.chest=onChest([0,D.top-.12,0]);J.hands=[];J.arms=[];
 [1,-1].forEach((s,i)=>{const L=limbs[s],a=s>0?3:6,arm=q.arms[i],sh=onChest(L.sh),mx=-s;
  const pole=rot(Rc,arm.pole||[mx*1,-.45,-.6]);
  const[el,wr]=ik(sh,arm.wrist,D.upper,D.fore,pole);
  const Ru=mmul(align(rot(Rc,L.dir),sub(el,sh)),Rc);let Rf=mmul(align(rot(Ru,L.dir),sub(wr,el)),Ru);
  const f=norm(arm.finger),n=norm(sub(arm.palm,mul(f,dot(f,arm.palm)))),C=[f,n,cross(f,n)];
  const fb=L.dir,nb=norm(sub([s,0,0],mul(fb,fb[0]*s))),Bm=[fb,nb,cross(fb,nb)],Rw=mmul(C,transpose(Bm));
  // forearm takes half of the wrist twist so the skin does not pinch
  const ax=norm(sub(wr,el)),flat=v=>norm(sub(v,mul(ax,dot(v,ax)))),have=flat(rot(Rf,nb)),want=flat(n),ang=Math.atan2(dot(cross(have,want),ax),dot(have,want));
  Rf=mmul(axisAngle(ax,ang*.55),Rf);
  set(a,Ru,sh,L.sh);set(a+1,Rf,el,L.el);set(a+2,Rw,wr,L.wr);J.arms[i]=[sh,el,wr];J.hands[i]=add(wr,f,.08)});
 J.legs=[];
 [1,-1].forEach((s,i)=>{const L=limbs[s],l=s>0?9:12,foot=q.feet[i],hip=add(pelvis,rot(Rp,sub(L.hip,pb))),mx=-s;
  const[kn,an]=ik(hip,foot.p,D.legU,D.legL,rot(Y,[mx*.28,0,1]));
  const Rt=mmul(align(rot(Y,sub(L.kn,L.hip)),sub(kn,hip)),Y),Rs=mmul(align(rot(Rt,sub(L.an,L.kn)),sub(an,kn)),Rt);
  set(l,Rt,hip,L.hip);set(l+1,Rs,kn,L.kn);set(l+2,mmul(Y,mmul(axisAngle(Yv,mx*.12),axisAngle(X,foot.pitch||0))),an,L.an);J.legs[i]=[hip,kn,an]});
 J.bones=out;return J}

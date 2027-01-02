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
 const F=32,v=[],ix=[];
 return{v,ix,
  vert(p,o){const i=v.length/F,z=[0,0,0];v.push(...p,0,0,0,o.skin[0],o.skin[1],o.skin[2],o.reg,o.zone||0,...(o.muscle||z),...(o.fat||z),...(o.jaw||z),...(o.nose||z),...(o.brow||z),...(o.cheek||z),o.edge??1,o.s||0,o.t||0);return i},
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
function headMesh(D,F){F=F||{gap:1,eye:1,nose:1,mouth:1,lip:1,brow:1,beard:0};
 const B=meshBuilder(),inside=[],H=D.head,w={2:1},R=REGION.head;
 const prof=[[-.135,.022,.028,.048],[-.115,.052,.06,.033],[-.085,.072,.082,.02],[-.045,.086,.097,.008],[0,.095,.108,0],[.045,.099,.111,-.004],[.085,.088,.1,-.008],[.115,.064,.073,-.008],[.132,.022,.026,-.008]];
 const part=prof.map(([y,rx,rz,cz],i)=>({s:i/(prof.length-1),c:[0,H+y,cz],rx,rz,w}));
 loft(B,inside,part,{rings:44,seg:48,reg:R,capA:true,capB:true});
 // face morph targets, applied to the skull verts by position
 for(let i=0;i<B.v.length/32;i++){const o=i*32,x=B.v[o],y=B.v[o+1]-H,z=B.v[o+2],front=clamp(z/.09,0,1),g=(cy,s)=>Math.exp(-((y-cy)**2)/(s*s));
  B.v.splice(o+17,12, x*.3*g(-.09,.045),0,0, 0,0,0, 0,0,.018*front*g(.035,.022), Math.sign(x)*.02*g(-.03,.035)*front,0,.008*g(-.03,.035)*front*min(1,abs(x)*20))}
 const nose=(u,y,z,rx,rz)=>({s:u,c:[0,H+y,z],rx,rz,w});
 const n0=B.v.length/32;loft(B,inside,[nose(0,.03,.098,.008,.008),nose(.6,-.012,.11,.012*F.nose,.014),nose(1,-.035,.105,.019*F.nose,.013)],{rings:6,seg:10,reg:R,capB:true});
 for(let i=n0;i<B.v.length/32;i++){const o=i*32;B.v.splice(o+20,3,(B.v[o])*.35,0,max(0,H+.02-B.v[o+1])*.4)}
 for(const s of[-1,1]){blob(B,inside,[s*.036*F.gap,H+.012,.096],[.0135*F.eye,.0065*F.eye,.008],{w,reg:R,zone:1},12);blob(B,inside,[s*.035*F.gap,H+.012,.103],[.0055*F.eye,.0058*F.eye,.003],{w,reg:R,zone:2},12);
  for(const[dy,r]of[[.0075,.0032],[-.0068,.0022]])tube(B,inside,[[s*(.036*F.gap-.015*F.eye),H+.012,.102],[s*.036*F.gap,H+.012+dy*F.eye,.108],[s*(.036*F.gap+.015*F.eye),H+.013,.099]],()=>r,w,{seg:8,n:10,reg:R});
  blob(B,inside,[s*.009,H-.037,.112],[.0045,.0028,.004],{w,reg:R,zone:3},8);
  blob(B,inside,[s*.037*F.gap,H+.033,.102],[.024,.0042*F.brow,.006],{w,reg:R,zone:2},8);blob(B,inside,[s*.098,H-.004,-.006],[.012,.028,.018],{w,reg:R},10)}
 if(F.beard==1||F.beard>=3)blob(B,inside,[0,H-.052,.098],[.028*F.mouth,.0045,.008],{w,reg:R,zone:2},10);
 if(F.beard==2||F.beard==3)blob(B,inside,[0,H-.095,.078],[.022,.02,.014],{w,reg:R,zone:2},10);
 if(F.beard==4)tube(B,inside,[[-.08,H-.04,.02],[-.052,H-.092,.07],[0,H-.103,.084],[.052,H-.092,.07],[.08,H-.04,.02]],()=>.013,w,{seg:16,n:10,reg:R,z:2});
 blob(B,inside,[0,H-.0605,.091],[.024*F.mouth,.005*F.lip,.01],{w,reg:R,zone:3},14);
 blob(B,inside,[0,H-.0695,.089],[.021*F.mouth,.0062*F.lip,.01],{w,reg:R,zone:3},14);
 return B.finish(inside)}
// ---------- head surface helpers, shared by hair and hats
const HEADP=[[-.135,.022,.028,.048],[-.115,.052,.06,.033],[-.085,.072,.082,.02],[-.045,.086,.097,.008],[0,.095,.108,0],[.045,.099,.111,-.004],[.085,.088,.1,-.008],[.115,.064,.073,-.008],[.132,.022,.026,-.008],[.137,0,0,-.008]];
function headAt(y){let i=1;while(i<HEADP.length-1&&y>HEADP[i][0])i++;const a=HEADP[i-1],b=HEADP[i],t=clamp((y-a[0])/(b[0]-a[0]),0,1);return[mix(a[1],b[1],t),mix(a[2],b[2],t),mix(a[3],b[3],t)]}
// point on the scalp: a = angle (PI/2 is the face), y relative to head centre, o = lift off the skin
function scalp(H,a,y,o){const[rx,rz,cz]=headAt(y),up=smooth((y-.085)/.052);return[(rx+o*(1-up*.6))*cos(a),H+y+o*up,cz+(rz+o*(1-up*.6))*sin(a)]}
const hairline=a=>{const f=Math.sin(a);return f>0?mix(.012,.064,pow(f,.6)):mix(.012,-.07,-f)};
// generic grid surface: fn(u,v) -> {p, e(edge distance), s, t, z}
function sheet(B,inside,nu,nv,fn,w,reg){const at=[];for(let j=0;j<=nv;j++){const row=[];for(let i=0;i<=nu;i++){const q=fn(i/nu,j/nv),W=q.w||w;
   const id=B.vert(q.p,{skin:topTwo(W),reg:q.reg??reg,zone:q.z||0,muscle:q.muscle,fat:q.fat,edge:q.e??1,s:q.s||0,t:q.t||0});inside[id]=q.c;row.push(id)}at.push(row)}
 for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=at[j][i],b=at[j][i+1],c=at[j+1][i],d=at[j+1][i+1];B.ix.push(a,c,b,b,c,d)}}
// tube along a list of points; r(u) gives the radius, wf(u) the bone weights
function tube(B,inside,pts,r,wf,o={}){const{seg=6,n=(pts.length-1)*4,reg=0,z=0}=o,at=u=>{const x=u*(pts.length-1),i=min(pts.length-2,x|0),t=x-i,p0=pts[max(0,i-1)],p1=pts[i],p2=pts[i+1],p3=pts[min(pts.length-1,i+2)];
   return[0,1,2].map(k=>.5*(2*p1[k]+(p2[k]-p0[k])*t+(2*p0[k]-5*p1[k]+4*p2[k]-p3[k])*t*t+(3*p1[k]-p0[k]-3*p2[k]+p3[k])*t*t*t))};
 sheet(B,inside,seg,n,(i,u)=>{const c=at(u),d=norm(sub(at(min(1,u+.02)),at(max(0,u-.02)))),x=norm(cross(d,abs(d[1])<.9?[0,1,0]:[1,0,0])),y=cross(d,x),a=i*2*PI,R=r(u);
   return{p:add(add(c,x,cos(a)*R),y,sin(a)*R),c,w:typeof wf=='function'?wf(u):wf,z,s:i,t:u}},null,reg)}
const rnd=i=>{const x=sin(i*127.1+311.7)*43758.5453;return x-floor(x)};
function hairMesh(D,style){
 if(!style)return null;
 const B=meshBuilder(),inside=[],H=D.head,w={2:1},reg=REGION.head,C=y=>[0,H+y,-.008];
 // fitted cap following a natural hairline; lift(a,u) adds volume (u: 0 hairline, 1 crown)
 const cap=(lift,line=hairline,nu=56,nv=24)=>sheet(B,inside,nu,nv,(i,u)=>{const a=i*2*PI,y=mix(line(a),.137,u),L=lift(a,u,y);return{p:scalp(H,a,y,L),c:C(min(y,.05)),s:a,t:u,e:u*.2+.001}},w,reg);
 const thin=(o)=>cap((a,u)=>mix(.0012,o,smooth(u*3)));
 const ball=(p,r)=>blob(B,inside,p,[r,r,r],{w,reg},8);
 const braid=(pts,r,wf,k=26)=>tube(B,inside,pts,u=>r*(1+.22*abs(sin(u*k*PI)))*(u>.93?(1-u)*9+.3:1),wf||w,{n:max(12,k*3),seg:6,reg});
 // strands that fall from the scalp: count, length, thickness, texture
 const fall=(n,len,r,style)=>{for(let k=0;k<n;k++){const a=PI*.5+.72+(k%(n/2|0))/((n/2|0)-1)*(2*PI-1.44),ring=k<(n/2|0),y0=ring?.075:.115,
   root=scalp(H,a,y0,.004),out=scalp(H,a,ring?.05:.085,r+(ring?.006:.012)),mid=scalp(H,a,-.01,r+(ring?.012:.022)),L=len*(.85+rnd(k)*.3),back=max(0,-sin(a));
   const end=[mid[0]*(1+min(.12,L*.4)),mid[1]-L,mid[2]-back*L*.22+(sin(a)>0?.012:0)],m=mix3(mid,end,.5),pts=L>.09?[root,out,mid,m,end]:[root,out,[mid[0],out[1]-L,mid[2]]];
   const wf=u=>L>.16&&u>.6?{2:1-(u-.6)*1.5,1:(u-.6)*1.5}:w;
   style=='braid'?braid(pts,r,wf,L*110|0||8):style=='loc'?tube(B,inside,pts,u=>r*(1+.12*sin(u*37+k))*(u>.92?.7:1),wf,{n:18,reg}):tube(B,inside,pts,u=>r*(1-u*.35),wf,{n:14,reg})}};
 const rows=()=>{thin(.0025);for(let k=-4;k<=4;k++){const x=k*.02,pts=[];for(let j=0;j<=8;j++){const th=mix(.62,PI+.45,j/8),a=cos(th),y=sin(th),sx=x*(.55+.45*sin(PI*min(1,j/8*.9+.05)));
    const Y=clamp(-.004+y*.142,-.055,.134),[rx,rz,cz]=headAt(Y),q=sqrt(max(.02,1-(sx/max(rx,abs(sx)+.004))**2));pts.push([sx,H+Y+.006,cz+(a>0?1:-1)*(rz+.004)*q*min(1,abs(a)*1.6)])}braid(pts,.0068,w,22)}};
 const bun=(y,z,r)=>{blob(B,inside,[0,H+y,z],[r,r*.85,r],{w,reg},18);for(let k=0;k<3;k++){const pts=[];for(let j=0;j<=12;j++){const a=j/12*2*PI,t=k*1.05;pts.push([cos(a)*r*.98,H+y+sin(a)*r*.82*cos(t),z+sin(a)*r*.98*sin(t)])}braid(pts,r*.17,w,16)}};
 switch(style){
  case 1:cap((a,u,y)=>.0012+smooth(u*4)*(.0035+.0016*sin(u*44+sin(a*3)*1.3)));break;
  case 2:cap((a,u)=>smooth(u*2.2+.12)*(.05+.02*smooth(u))+.006*sin(a*23+u*31)*sin(u*47-a*9)*smooth(u*5),a=>hairline(a)+.004,96,48);break;
  case 3:thin(.004);sheet(B,inside,56,18,(i,v)=>{const a=i*2*PI,side=smooth(v/.12),top=v>.72?(v-.72)/.28:0,y=.072+min(v,.72)/.72*.13,q=1-top;
     const n=.0025*sin(a*40+v*60)*sin(v*90);return{p:[(.092+side*.008+n)*cos(a)*q,H+y+top*.006+n,-.012+(.1+side*.004+n)*sin(a)*q],c:C(.1),s:a,t:v}},w,reg);break;
  case 4:thin(.007);fall(46,.13,.0092,'loc');for(let k=0;k<22;k++){const a=rnd(k)*2*PI;ball(scalp(H,a,.1+rnd(k+9)*.035,.008),.014)}break;
  case 5:thin(.0038);break;
  case 6:cap((a,u)=>.0015+smooth(u*5)*(.008+.0015*sin(a*60)*sin(u*50)),a=>sin(a)>.35?.068:hairline(a));break;
  case 7:thin(.0025);for(let k=0;k<150;k++){const y=.075+pow(rnd(k),.7)*.062,a=rnd(k+200)*2*PI;if(y<hairline(a)+.01)continue;ball(scalp(H,a,y,.008+rnd(k+5)*.012),.0105+rnd(k+3)*.004)}break;
  case 8:thin(.004);for(let k=0;k<80;k++){const y=.05+rnd(k)*.085,a=k*2.39996,Y=max(y,hairline(a)+.006),p=scalp(H,a,Y,.002),q=scalp(H,a,min(.137,Y+.012),.032);
     tube(B,inside,[p,mix3(p,q,.5),q],u=>.0062*(1+.35*abs(sin(u*5*PI)))*(1-u*.4),w,{n:10,seg:5,reg})}break;
  case 9:thin(.007);fall(52,.06,.0085,'loc');break;
  case 10:thin(.007);fall(48,.27,.0085,'loc');break;
  case 11:rows();break;
  case 12:thin(.006);fall(56,.2,.0068,'braid');break;
  case 13:thin(.006);fall(52,.36,.0062,'braid');break;
  case 14:rows();bun(.155,-.04,.047);break;
  case 15:cap((a,u)=>.0015+smooth(u*4)*.006+.0012*sin(a*46)*smooth(u*4));bun(.118,-.088,.038);break;
  case 16:cap((a,u)=>.0015+smooth(u*4)*.008+.0012*sin(a*46)*smooth(u*4));{const p=[[0,H+.075,-.11],[0,H+.085,-.158],[0,H+.01,-.175],[0,H-.09,-.155],[0,H-.17,-.14]];
     for(let k=0;k<9;k++){const dx=(rnd(k)-.5)*.045,dz=(rnd(k+7)-.5)*.03;tube(B,inside,p.map((q,j)=>j?[q[0]+dx*min(1,j*.6),q[1],q[2]+dz]:q),u=>.015*(1-u*.8)+.002,u=>({2:1-u*.5,1:u*.5}),{reg})}
     tube(B,inside,[[-.024,H+.077,-.112],[0,H+.097,-.125],[.024,H+.077,-.112]],()=>.008,w,{reg,z:2})}break;
  case 17:cap((a,u)=>.0015+smooth(u*3)*(.009+.016*max(0,sin(a))*sin(PI*min(1,u*1.3)))+.0022*sin(a*38)*smooth(u*3));break;
  case 18:case 19:{const long=style==19;cap((a,u)=>.002+smooth(u*3)*.014+.001*sin(a*70));
    sheet(B,inside,60,26,(i,v)=>{const a=PI*.5+.62+i*(2*PI-1.24),back=max(0,-sin(a)),y0=.1,len=long?.34+back*.1:.16+back*.04,y=y0-v*len;
      const s=scalp(H,a,max(y,-.01),.02+.006*sin(a*19)),hang=max(0,-.01-y),p=[s[0]*(1+hang*(long?.5:.35)),H+y+sin(a*31)*.006*(v>.95),s[2]-back*hang*.3+.002*sin(a*53+v*9)];
      return{p,c:[0,H+y,-.008],s:a,t:v,w:hang>.08?{2:max(.25,1-(hang-.08)*4),1:min(.75,(hang-.08)*4)}:w}},w,reg)}break;
  case 20:thin(.0022);sheet(B,inside,40,24,(i,u)=>{const th=mix(.55,PI+.35,u),side=(i-.5)*2,Y=clamp(sin(th)*.145,-.05,.137),[rx,rz,cz]=headAt(Y),f=cos(th),base=[0,H+Y+.004,cz+(f>0?1:-1)*rz*min(1,abs(f)*1.5)];
     const d=norm([0,sin(th),cos(th)]),h=(.052+.012*sin(u*47))*sin(PI*clamp(u*.92+.04,0,1))*(1-side*side);return{p:add([side*.022,base[1],base[2]],d,max(0,h)),c:add(base,d,-.04),s:i,t:u}},w,reg);break;
  case 21:thin(.006);fall(64,.17,.0105,'loc');fall(20,.07,.009,'loc');break;
  case 22:thin(.006);fall(38,.2,.0135,'loc');break;
  case 23:thin(.005);for(let k=0;k<60;k++){const a=k*2.39996,y=max(.07+rnd(k)*.065,hairline(a)+.006),p=scalp(H,a,y,.003),h=.07+rnd(k+4)*.07;tube(B,inside,[p,[p[0]*1.2,p[1]+h,p[2]*1.15],[p[0]*1.6,p[1]+h*.8,p[2]*1.4]],u=>.0095*(1+.12*sin(u*30)),w,{n:12,seg:6,reg})}break;
  case 24:thin(.005);bun(.125,-.085,.035);for(let k=0;k<30;k++){const x=(rnd(k)-.5)*.1,z=(rnd(k+9)-.5)*.07,L=.18+rnd(k+3)*.12;tube(B,inside,[[x*.3,H+.13,-.1],[x,H+.15,-.16+z],[x*1.4,H+.03,-.2+z],[x*1.6,H+.03-L,-.17+z]],()=>.0085,u=>({2:1-u*.5,1:u*.5}),{n:18,reg})}break;
  case 25:thin(.006);fall(34,.24,.0095,'loc');bun(.16,-.03,.043);break;
  case 26:thin(.006);fall(40,.14,.0095,'loc');fall(40,.11,.0095,'loc');break;
  default:thin(.005)}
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
// ---------- imported shoe model
let htmRaw=null;
function htmMesh(D){
 const bytes=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
 htmRaw||=HTM_SHOES.map(([p,t])=>{const P=Float32Array.from(new Int16Array(bytes(p)),v=>v/20000),ix=new Uint16Array(bytes(t)),N=new Float32Array(P.length),at=i=>[P[i*3],P[i*3+1],P[i*3+2]];
  for(let i=0;i<ix.length;i+=3){const a=at(ix[i]),f=cross(sub(at(ix[i+1]),a),sub(at(ix[i+2]),a));for(let j=0;j<3;j++)for(let k=0;k<3;k++)N[ix[i+j]*3+k]+=f[k]}
  return{P,N,ix}});
 const v=[],ix=[],S=.31*D.k/23.07,{limbs}=bodyParts(D);
 [1,-1].forEach((side,n)=>{const an=limbs[side].an,bone=(side>0?9:12)+2,base=v.length/32;
  // the model's +x shoe goes on the +x foot
  const foot=an[0]>0?htmRaw[0]:htmRaw[1],lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];
  for(let i=0;i<foot.P.length;i++){const j=i%3;lo[j]=min(lo[j],foot.P[i]);hi[j]=max(hi[j],foot.P[i])}
  const sz=.3*D.k/(hi[2]-lo[2]),sx=.145*D.k/(hi[0]-lo[0]);
  for(let i=0;i<foot.P.length;i+=3){const x=foot.P[i],y=foot.P[i+1],z=foot.P[i+2],m=norm([foot.N[i]/sx,foot.N[i+1]/sz,foot.N[i+2]/sz]);
   const mz=z*D.k/S,my=(y+.005)*D.k/S,sole=keyed([[-11.5,3.4],[0,3.05],[5,2.8],[11.5,2.2]],mz),laces=min(min(mz+2.6,5.6-mz),min(1.7-abs(x*D.k/S),my-(7.9-(mz+2.6)*.5)));
   v.push(an[0]+(x-(lo[0]+hi[0])/2)*sx,(y-lo[1])*sz+((z-lo[2])/(hi[2]-lo[2])<.55?max(0,(y-lo[1])-.45*(hi[1]-lo[1]))*sz*1.4:0),an[2]-.093*D.k+(z-lo[2])*sz,...m,bone,bone,1,11,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 1,my-sole,laces)}
  for(const i of foot.ix)ix.push(base+i)});
 return{v,ix}}
// ---------- procedural 950-style duck boot (same vertex layout as the imported shoe)
function boot950Mesh(D){
 const v=[],ix=[],k=D.k,{limbs}=bodyParts(D);
 for(const side of[1,-1]){const an=limbs[side].an,footBone=(side>0?9:12)+2;
  // rings are in boot space: ankle at 0, ground at -.108, toe toward +z. zone: [above sole, lace]
  const loft=(rings,zone)=>{const n=rings[0].length,base=v.length/32,P=rings.flat(),N=P.map(()=>[0,0,0]),T=[];
   for(let r=0;r<rings.length-1;r++)for(let i=0;i<n;i++){const a=r*n+i,b=r*n+(i+1)%n;T.push([a,b,a+n],[b,b+n,a+n])}
   for(const t of T){const f=cross(sub(P[t[1]],P[t[0]]),sub(P[t[2]],P[t[0]]));for(const i of t)for(let j=0;j<3;j++)N[i][j]+=f[j]}
   P.forEach((p,i)=>{const r=i/n|0,c=[0,1,2].map(j=>rings[r].reduce((s,q)=>s+q[j],0)/n);let m=norm(N[i]);if(m.reduce((s,x,j)=>s+x*(p[j]-c[j]),0)<0)m=m.map(x=>-x);
    const bone=p[1]>.02?footBone-1:footBone,py=p[1]>.02?.02+(p[1]-.02)*.5:p[1];v.push(an[0]+p[0]*k,(py+.108)*k,an[2]+p[2]*k,...m,bone,bone,1,11,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 0,0,0, 1,...zone)});
   for(const t of T)ix.push(...t.map(i=>base+i))};
  const ring=fn=>Array.from({length:18},(_,i)=>fn(i/18*2*PI)),pw=(x,e)=>Math.sign(x)*Math.abs(x)**e;
  const foot=[[-.094,.004,-.04],[-.085,.042,-.015],[-.065,.062,.008],[-.01,.066,.016],[.05,.068,.008],[.1,.069,-.008],[.15,.066,-.022],[.185,.054,-.034],[.212,.028,-.052],[.219,.002,-.062]];
  const slab=(rows,base,zone,g=0)=>loft(rows.map(([z,w,top])=>ring(a=>[pw(cos(a),.7)*(w+g),sin(a)>=0?base+(top+g-base)*sin(a)**.7:base,z])),zone);
  slab(foot.map(([z,w])=>[z*1.03,w+.008,-.064]),-.098,[-1,-1]);
  for(const z of[-.065,-.025,.045,.09,.135,.175])slab([[z-.012,.052,-.094],[z+.012,.052,-.094]],-.108,[-1,-1]);
  slab(foot,-.066,[1,-1]);slab(foot.slice(5),-.064,[1,1],.004);
  for(const[z,w,top]of[[.12,.068,-.013],[.147,.066,-.021],[.174,.058,-.03]])slab([[z-.004,w,top],[z,w,top+.004],[z+.004,w,top]],-.064,[1,1],.004);
  const oval=(y,rx,rz)=>ring(a=>[cos(a)*rx,y,sin(a)*rz-.008]);
  loft([oval(-.045,.063,.074),oval(.02,.061,.068),oval(.07,.06,.068),oval(.17,.066,.073),oval(.28,.074,.08)],[1,-1]);
  for(const[y,rx,rz,h]of[[.07,.061,.069,.006],[.278,.074,.08,.011]])loft([oval(y-h,rx,rz),oval(y,rx+h,rz+h),oval(y+h,rx,rz)],[1,1]);
  const front=[[-.012,.128],[.012,.094],[.04,.067],[.095,.06],[.155,.063],[.215,.067]];
  for(const x of[-.031,.031])loft(front.map(([y,z])=>ring(a=>[x+cos(a)*.011,y,z+sin(a)*.011])),[1,1]);
  for(const[y,z]of[[.022,.092],[.07,.072],[.125,.072],[.19,.076]])loft([-.038,-.033,.033,.038].map((x,i)=>ring(a=>{const r=i%3?.009:.002;return[x,y+cos(a)*r,z+sin(a)*r]})),[1,1]);
 }
 return{v,ix}}
// ---------- clothing. Every piece is cut from the body's own rings and weights, then offset outward, so it moves with the player.
const TOPS={tank:{pat:1,t:.014,sl:0,neck:[.072,.13,.07],arm:1,num:1},shirt:{pat:6,t:.019,sl:.95,neck:[.07,.07,.045],flap:1},shirtss:{pat:3,t:.02,sl:.4,neck:[.07,.075,.048],flap:1},
 bomber:{pat:8,t:.029,sl:.95,neck:[.07,.06,.045],collar:.022,loose:1},coach:{pat:8,t:.025,sl:.95,neck:[.07,.07,.045],flap:1,loose:1},
 puffer:{pat:8,t:.045,sl:.95,neck:[.074,.06,.045],collar:.05,loose:1},retro:{pat:2,t:.014,sl:0,neck:[.066,.1,.06],arm:1,num:1},
 tee:{pat:3,t:.017,sl:.37,neck:[.07,.075,.045],num:1},striped:{pat:4,t:.017,sl:.37,neck:[.07,.075,.045]},polo:{pat:5,t:.017,sl:.36,neck:[.068,.07,.045]},
 longsleeve:{pat:6,t:.016,sl:.95,neck:[.07,.07,.045]},compression:{pat:7,t:.0075,sl:.95,neck:[.066,.055,.04],tight:1},
 warmup:{pat:8,t:.028,sl:.95,neck:[.07,.06,.045],collar:.055,loose:1},varsity:{pat:9,t:.031,sl:.95,neck:[.072,.065,.045],collar:.022,loose:1},
 cutoff:{pat:10,t:.028,sl:.04,neck:[.078,.09,.06],hood:1,loose:1},hoodie:{pat:10,t:.031,sl:.955,neck:[.078,.085,.055],hood:1,loose:1,num:1}};
const BOTTOMS={shorts:{pat:15,t:.017,end:.47,flare:.022},longshorts:{pat:15,t:.019,end:.57,flare:.022},retroshorts:{pat:2,t:.013,end:.27,flare:.01},
 compresspants:{pat:7,t:.0055,end:.95,tight:1},jeans:{pat:11,t:.016,end:.96,flare:.014},cargo:{pat:12,t:.022,end:.95,flare:.016,pockets:1},
 baggy:{pat:13,t:.031,end:.95,flare:.012,cuff:1},joggers:{pat:14,t:.022,end:.93,flare:-.008,cuff:1},tights:{pat:15,t:.017,end:.45,flare:.02,under:1}};
const SHOES={low:{top:1,pat:16},mid:{top:.9,pat:16},high:{top:.82,pat:16},runner:{top:.95,pat:22},retrokicks:{top:.83,pat:16},boot:{top:.74,pat:23,fat:1.08}};
const baseOf=(slot,id)=>DATA.clothing[slot]?.[id]?.base||id;
function garment(D,slot,item,worn){const id=baseOf(slot,item);
 const B=meshBuilder(),inside=[],{torso,limbs}=bodyParts(D),P=D.pelvis,T=D.top,k=D.k;let hide=0,pat=0;
 // a sleeve / leg / torso shell. o: s0,s1,off(u,s,a),zone,edge(u,a,s,p),side(keeps trouser legs apart)
 const shell=(part,o)=>sheet(B,inside,o.seg||36,o.rings||30,(i,u)=>{const a=i*2*PI,s=mix(o.s0,o.s1,u),q=sample(part,s),ca=cos(a),sa=sin(a),off=o.off(u,s,a);
   let p=[q.c[0]+(q.rx+off)*ca,q.c[1],q.c[2]+(q.rz+off)*sa];if(o.side&&p[0]*o.side<.0035)p[0]=.0035*o.side;const rad=[ca,0,sa];
   return{p,c:q.c,w:q.w,muscle:mul(rad,q.rx*q.m),fat:mul(rad,q.rx*q.f),reg:typeof o.reg=='function'?o.reg(s):o.reg,z:o.zone,s:o.sv?o.sv(a):a,t:s,e:o.edge?o.edge(u,a,s,p):1}},null,0);
 const len=part=>abs(part[part.length-1].c[1]-part[0].c[1])||.6;
 const fold=(s,a,at,amt)=>amt*Math.exp(-(((s-at)/.07)**2))*(.5+.5*sin(s*150+sin(a*3)*2.2));
 const ell=(x,y,cx,cy,rx,ry)=>(hypot((x-cx)/rx,(y-cy)/ry)-1)*min(rx,ry);
 if(slot=='top'){const G=TOPS[id]||TOPS.tee;pat=G.pat;const s0=G.tight?.19:G.loose?.13:.15,[nw,nf,nb]=G.neck,under=BOTTOMS[baseOf('bottom',worn?.bottom)]?.t||.017;
  shell(torso,{s0,s1:.975,rings:56,seg:64,reg:2,
   off:(u,s,a)=>{const drape=G.tight?0:smooth((.62-s)/.4)*(G.loose?.02:.012),hem=G.tight?0:max(0,under-G.t+.012)*smooth((.34-s)/.15),sh=smooth((s-.82)/.12);
     return mix(G.t+drape+hem+(G.tight?0:fold(s,a,.3,.006)+fold(s,a,.72,.0025)*abs(cos(a))),G.arm?.012:G.t*.75,sh)},
   edge:(u,a,s,p)=>{let e=min((s-s0)*len(torso),ell(p[0],p[1],0,T+.062,nw,sin(a)>0?nf:nb));
     if(G.arm)e=min(e,ell(abs(p[0]),p[1],D.shoulderX+.008,T-.045,D.shoulderX*.36+.008,.15*k));return e}});
  hide=maskOf('torsoLow');
  if(G.sl)for(const s of[1,-1]){const arm=limbs[s].arm,L=D.upper+D.fore,end=G.sl;
   shell(arm,{s0:-.07,s1:end,rings:40,seg:28,reg:armReg(s),zone:3,
    off:(u,q,a)=>{const loose=G.tight?.006:G.loose?.022:.012,cuff=end>.8?smooth((q-end+.07)/.05):0;
      return mix(loose*mix(.3,1,smooth((q-.02)/.2))+(G.tight?0:fold(q,a,.5,.01)+fold(q,a,.82,.006)+(end<.5?.012*smooth(u):0)),.006,cuff)},
    edge:(u,a,q)=>(end-q)*L});
   if(end>.5)hide|=maskOf('shoulder','upperR','upperL','foreR','foreL')}
  if(G.collar)tube(B,inside,[...Array(17)].map((_,i)=>{const a=i/16*2*PI;return[cos(a)*(nw+.004),T+.05-max(0,sin(a))*.035,-.004+sin(a)*(sin(a)>0?.092:.078)]}),()=>G.collar*.42,{1:.8,2:.2},{seg:8,reg:2,z:1});
  if(id=='polo'||G.flap)for(const s of[1,-1])sheet(B,inside,8,4,(i,j)=>{const a=PI/2+s*mix(.13,2.9,i),r=nw+.006+j*(.03+.018*(i<.15)),dip=max(0,sin(a));
    return{p:[cos(a)*r*1.05,T+.062-dip*.055-j*.022-(i<.12)*j*.012,-.004+sin(a)*(.072+j*.036+dip*.012)],c:[0,T-.1,0],z:1}},{1:1},2);
  if(G.hood){ // folded hood resting on the upper back, its opening wrapped round the neck
   sheet(B,inside,32,14,(i,v)=>{const a=PI+i*PI,x=cos(a),z=sin(a),r=1-v*.35,drop=sin(v*PI*.5);return{p:[x*(.088+.055*sin(v*PI))*r,T+.055-drop*.2*(-z),-.012+z*(.078+.085*sin(v*PI*.85))],c:[0,T-.05,0],e:1}},{1:1},2);
   tube(B,inside,[...Array(13)].map((_,i)=>{const a=-.55+i/12*(PI+1.1),b=PI+a;return[cos(b)*.092,T+.05+(sin(b)>0?-.03:.012),-.008+sin(b)*(sin(b)>0?.092:.095)]}),()=>.018,{1:.85,2:.15},{seg:8,reg:2});
   for(const s of[-1,1]){const f=P+.36*k,z=.118+G.t;tube(B,inside,[[s*.045,T+.02,.095],[s*.038,T-.09,z+.012],[s*.042,f,z+.01]],()=>.0042,{1:1},{reg:2,z:1});blob(B,inside,[s*.042,f-.014,z+.01],[.006,.016,.006],{w:{1:1},reg:2,zone:2},8)}}}
 if(slot=='bottom'){const G=BOTTOMS[id]||BOTTOMS.shorts;pat=G.pat;const L=D.legU+D.legL;
  shell(torso,{s0:.0,s1:.3,rings:16,seg:56,reg:8,off:(u,s,a)=>G.t*.8+(G.tight?0:.003*smooth((u-.88)/.06)),edge:(u)=>(1-u)*.12+.0});
  for(const s of[1,-1]){const mx=-s,end=G.end,leg=limbs[s].leg;
   shell(leg,{s0:.02,s1:end,rings:44,seg:32,side:mx,reg:legReg,zone:3,sv:a=>a*1+(mx<0?0:0),
    off:(u,q,a)=>{const cuff=G.cuff?smooth((q-end+.08)/.05):0;return mix(mix(G.tight?G.t:.006,G.t,smooth(u*3))+(G.flare||0)*u+(G.tight?0:fold(q,a,.5,.007)+(G.end>.8?fold(q,a,.9,.009):0)+.003*sin(a*5+q*9)*u),.009,cuff)},
    edge:(u,a,q)=>(end-q)*L});
   if(G.pockets)blob(B,inside,[mx*(D.hipX+.082),P-D.legU*.66,.004],[.022,.085,.058],{w:{[s>0?9:12]:1},reg:9,zone:1},16);
   if(G.under)shell(leg,{s0:end-.12,s1:.92,rings:28,seg:28,reg:legReg,zone:1,off:()=>.0055,edge:(u,a,q)=>(.92-q)*L})}
  hide=maskOf('hips');if(G.end>=.44||G.under)hide|=maskOf('thigh');if(G.end>.8||G.under)hide|=maskOf('knee','shin')}
 if(slot=='shoes'&&id=='boot950')return{mesh:boot950Mesh(D),hide:maskOf('foot'),pat:25};
 if(slot=='shoes'&&id=='htm')return{mesh:htmMesh(D),hide:maskOf('foot'),pat:25};
 if(slot=='shoes'){const G=SHOES[id]||SHOES.low,f=G.fat||1;pat=G.pat;
  const sec=[[-.094,.012,.07],[-.086,.042,.104],[-.062,.054,.118],[-.02,.058,.122],[.025,.061,.114],[.07,.065,.092],[.12,.065,.074],[.165,.058,.064],[.198,.044,.052],[.214,.022,.038],[.219,.002,.026]];
  for(const s of[1,-1]){const L=limbs[s],an=L.an,w={[(s>0?9:12)+2]:1};
   sheet(B,inside,40,30,(i,v)=>{const x=v*(sec.length-1),n=min(sec.length-2,x|0),t=x-n,[z,wd,top]=[0,1,2].map(j=>mix(sec[n][j],sec[n+1][j],t)),a=i*2*PI,ca=cos(a),sa=sin(a);
     const bot=-.002+.016*smooth((z-.13)/.09),mid=bot+(top-bot)*.42,sole=sa<-.2?1.07:1,px=Math.sign(ca)*pow(abs(ca),sa<0?.5:.8)*wd*f*sole,py=sa<0?mid-pow(-sa,.45)*(mid-bot):mid+pow(sa,.85)*(top*f-mid);
     return{p:[an[0]+px*D.k,py*D.k,an[2]+z*f*D.k],c:[an[0],mid*D.k,an[2]+z*D.k],s:px,t:z}},w,11);
   const at=(x,y,z)=>[an[0]+x*D.k,y*D.k,an[2]+z*f*D.k];
   const rim=[];for(let j=0;j<=24;j++){const a=j/24*2*PI,z=.062+cos(a)*.158;rim.push(at(sin(a)*(.062+.007*cos(a))*f*(j%12?1:.3),.006+.016*smooth((z-.13)/.09),z))}
   tube(B,inside,rim,()=>.0065,w,{reg:11,z:2,n:48});
   for(let j=0;j<5;j++){const z=.035+j*.022,y=(.112-j*.0095)*f;for(const d of[1,-1])tube(B,inside,[at(-.03*d,y-.008,z),at(0,y+.006,z+.009),at(.03*d,y-.008,z+.018)],()=>.0032,w,{reg:11,z:2,n:8})}
   tube(B,inside,[at(0,.075,-.088),at(0,.102,-.09),at(0,.098,-.074)],()=>.006,w,{reg:11,z:2,n:8});
   // raised parts: stacked sole, toe and heel overlays, padded collar, tongue and a side design picked per shoe
   const v=[...String(item)].reduce((h,c)=>h*31+c.charCodeAt(0)>>>0,7),chunk=id=='runner'?1.35:1+(v%4)*.1;
   const surf=(d,z,h)=>{let n=0;while(n<sec.length-2&&z>sec[n+1][0])n++;const t=clamp((z-sec[n][0])/(sec[n+1][0]-sec[n][0]),0,1),wd=mix(sec[n][1],sec[n+1][1],t),top=mix(sec[n][2],sec[n+1][2],t),
     bot=-.002+.016*smooth((z-.13)/.09),mid=bot+(top-bot)*.42,sa=pow(h,1/.85);return at(d*(pow(max(0,1-sa*sa),.4)*wd*f+.003),mid+sa*(top*f-mid),z)};
   const outline=(y,grow)=>Array.from({length:25},(_,j)=>{const q=j/24*2*PI,z=.062+cos(q)*(.156+grow);return at(sin(q)*(.065+.007*cos(q)+grow)*f,y+.018*smooth((z-.13)/.09),z)});
   tube(B,inside,outline(.016*chunk,.003),()=>.013*chunk,w,{reg:11,z:1,n:48,seg:10});
   tube(B,inside,outline(.002,.004),()=>.0055,w,{reg:11,z:2,n:48,seg:8});
   for(const d of[1,-1]){const line=(pts,r,z)=>tube(B,inside,pts.map(([q,h])=>surf(d,q,h)),()=>r,w,{reg:11,z,n:16,seg:8});
     line([[-.084,.35],[-.05,.55],[-.01,.25]],.0055,1);line([[.13,.15],[.17,.55],[.205,.3]],.0055,1);
     if(v%5==0)line([[-.075,.5],[-.01,.05],[.07,.15],[.13,.5]],.006,2);
     else if(v%5==1)for(let j=0;j<3;j++)line([[-.01+j*.032,.08],[.01+j*.032,.72]],.0048,2);
     else if(v%5==2)line([[-.07,.15],[-.035,.5],[.005,.12],[.05,.45],[.11,.12]],.005,2);
     else if(v%5==3)line([[-.055,.12],[.025,.9],[.06,.98]],.009,2);
     else blob(B,inside,at(d*.066,.018,-.052),[.007,.013*chunk,.032],{w,reg:11,zone:2},12)}
   const collar=Array.from({length:17},(_,j)=>{const q=j/16*2*PI;return at(sin(q)*.049,.114*G.top+.012*max(0,-cos(q)),-.038+cos(q)*.05)});
   tube(B,inside,collar,()=>.011,w,{reg:11,z:1,n:32,seg:10});
   blob(B,inside,at(0,.108*G.top,.018),[.027,.014,.044],{w,reg:11,zone:1},14);
   shell(L.leg,{s0:G.top*.94,s1:1,rings:12,seg:28,reg:legReg,zone:1,off:(u)=>.017*f+.006*sin(PI*min(1,u*5))*(u<.2),sv:a=>1,edge:(u)=>u*.08})}
  hide=maskOf('foot')}
 if(slot=='socks'){pat=17;const s0=id=='tall'?.68:id=='ankle'?.91:.8;for(const s of[1,-1])shell(limbs[s].leg,{s0,s1:1,rings:16,reg:legReg,off:u=>.0045,edge:(u,a,q)=>(q-s0)*(D.legU+D.legL)})}
 if(slot=='sleeve'){pat=7;for(const s of[1,-1])if(id=='both'||(id=='right')==(s>0)){shell(limbs[s].arm,{s0:.2,s1:.93,rings:34,reg:armReg(s),off:()=>.0042,edge:(u,a,q)=>min(q-.2,.93-q)*(D.upper+D.fore)})}}
 if(slot=='head'){const H=D.head,C=[0,H,-.008];
  if(id=='band'){pat=17;sheet(B,inside,56,4,(i,v)=>{const a=i*2*PI;return{p:scalp(H,a,mix(.043,.078,v)-max(0,-sin(a))*.012,.011+.003*sin(v*PI)),c:C,s:a,t:v,e:min(v,1-v)*.035+.008}},w_,0)}
  else if(id=='durag'){pat=24;const line=a=>sin(a)>0?.06:mix(.03,-.035,-sin(a));
   sheet(B,inside,56,18,(i,v)=>{const a=i*2*PI,y=mix(line(a),.137,v);return{p:scalp(H,a,y,.0105+.0012*sin(a*7)*(1-v)),c:C,s:a,t:v,e:v*.2+.004}},w_,0);
   for(const s of[-1,1])sheet(B,inside,6,14,(i,v)=>({p:[s*(.012+v*.045)+(i-.5)*(.03+v*.022),H-.02-v*.17,-.122-.02*sin(v*PI)+.006*sin(v*9+s)],c:[0,H-v*.17,0],s:i,t:v}),w_,0);
   blob(B,inside,[0,H-.018,-.118],[.028,.016,.016],{w:w_,reg:0,zone:0},12)}
  else{const bean=id=='beanie',back=id=='backcap',dir=back?-1:1;pat=bean?19:18;
   const line=a=>{const f=sin(a)*dir;return bean?(sin(a)>0?.05:mix(.05,-.03,-sin(a))):(f>0?mix(.034,.056,f):mix(.034,.022,-f))};
   sheet(B,inside,56,24,(i,v)=>{const a=i*2*PI,y=mix(line(a),.137,v),crown=smooth(v*1.6),o=bean?.016+.004*(v<.28)+.006*crown:.0135+.009*crown*(1+.5*max(0,sin(a)*dir));
     const p=scalp(H,a,y,o);if(bean){const sl=smooth((v-.45)/.55);p[1]+=sl*.028;p[2]-=sl*.028}else p[1]+=.006*crown;
     return{p,c:C,s:a,t:v,z:bean&&v<.27?1:0,e:!bean&&sin(a)*dir<0?ell(p[0],p[1],0,H+line(-PI/2*dir),.038,.036):v*.2+.004}},w_,0);
   if(!bean){ // curved brim with thickness, plus the top button
    const brim=(dy,z)=>sheet(B,inside,28,8,(i,v)=>{const a=mix(.42,PI-.42,i),q=scalp(H,dir>0?a:-a,line(dir>0?a:-a)+.002,.013),reach=v*.078*pow(sin(PI*clamp(i*.9+.05,0,1)),.55);
      return{p:[q[0]*(1+v*.08),q[1]+dy-v*.006-pow(abs(i-.5)*2,2)*.014*v,q[2]+dir*reach],c:[q[0],q[1]+(dy<0?.05:-.05),q[2]],s:i,t:v,z,e:(1-v)*.078+.001}},w_,0);
    brim(0,0);brim(-.0065,2);blob(B,inside,[0,H+.157,-.008],[.009,.005,.009],{w:w_,reg:0,zone:1},10)}}}
 if(slot=='extra'){const H=D.head,th=(TOPS[baseOf('top',worn?.top)]||TOPS.tee).t;
  if(id=='chain'){pat=20;for(let n=0;n<34;n++){const a=n/34*2*PI,f=max(0,sin(a)),x=cos(a)*.074,y=T+.05-pow(f,1.7)*.17,z=sin(a)>0?mix(.07,.114+th,smooth(f*1.3)):-.004+sin(a)*(.07+th*.5);
     blob(B,inside,[x,y,z],n%2?[.0085,.006,.005]:[.006,.0085,.005],{w:{1:1},reg:2,zone:0},8)}
   blob(B,inside,[0,T-.145,.12+th],[.022,.027,.008],{w:{1:1},reg:2,zone:1},14)}
  if(id=='goggles'){pat=20;for(const s of[-1,1]){tube(B,inside,[...Array(13)].map((_,i)=>{const a=i/12*2*PI;return[s*.037+cos(a)*.027,H+.012+sin(a)*.018,.117-abs(cos(a))*.004*(s*cos(a)>0)]}),()=>.0042,w_,{reg:0});
     tube(B,inside,[[s*.064,H+.015,.11],[s*.098,H+.018,.06],[s*.108,H+.022,-.02],[s*.085,H+.024,-.085],[0,H+.026,-.122]],()=>.005,w_,{reg:0,z:1})}
    tube(B,inside,[[-.011,H+.018,.117],[0,H+.024,.122],[.011,H+.018,.117]],()=>.0035,w_,{reg:0})}
  if(id=='wristbands'){pat=17;for(const s of[1,-1])shell(limbs[s].arm,{s0:.86,s1:.95,rings:6,reg:armReg(s),off:u=>.006+.003*sin(PI*u),edge:u=>min(u,1-u)*.06+.006})}
  if(id=='kneepads'){pat=21;const low=BOTTOMS[baseOf('bottom',worn?.bottom)],o=low?.end>.8?low.t+.008:.008;for(const s of[1,-1])shell(limbs[s].leg,{s0:.43,s1:.59,rings:16,reg:legReg,off:(u,q,a)=>o+.004*sin(PI*u)+.009*pow(max(0,sin(a)),2)*sin(PI*u),edge:u=>min(u,1-u)*.1})}}
 return{mesh:B.ix.length?B.finish(inside):null,hide,pat}}
const w_={2:1};
// One program for skin, hair and every fabric; colorways are uniforms. x = (edge distance, around, along).
const skinProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;layout(location=2)in vec3 sk;layout(location=3)in vec2 meta;
layout(location=4)in vec3 mm;layout(location=5)in vec3 mf;layout(location=6)in vec3 f0;layout(location=7)in vec3 f1;layout(location=8)in vec3 f2;layout(location=9)in vec3 f3;layout(location=10)in vec3 ex;
uniform mat4 VP,bones[15];uniform vec3 sway;uniform float hairY;uniform vec2 body;uniform vec4 face;out vec3 p,n,b,bn,x;flat out int reg,zone;
void main(){vec3 q=a+mm*body.x+mf*body.y+f0*face.x+f1*face.y+f2*face.z+f3*face.w;
mat4 m=bones[int(sk.x)]*sk.z+bones[int(sk.y)]*(1.-sk.z);p=(m*vec4(q,1)).xyz;if(hairY>0.)p+=sway*pow(clamp((hairY+.05-a.y)/.25,.04,1.5),1.4);n=mat3(m)*nn;b=a;bn=nn;x=ex;reg=int(meta.x+.5);zone=int(meta.y+.5);gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n,b,bn,x;flat in int reg,zone;out vec4 o;uniform int hide,pat;uniform vec3 colA,colB,colC;uniform float fabric,kind,decal,decalTop,headY;uniform vec2 hat;uniform sampler2D names,drip;uniform float dripOn;
float side_(float s){return abs(s);}
float line(float d,float w){return 1.-smoothstep(w,w+fwidth(d)+.0004,abs(d));}
void main(){if(((hide>>reg)&1)==1)discard;
if(kind>1.5&&hat.x>-1.&&b.y>headY+hat.x+hat.y*b.z)discard;
if(kind>.5&&kind<1.5&&x.x<0.)discard;
vec3 N=normalize(n);if(dot(N,eye-p)<0.)N=-N;
vec3 c=zone==1?colB:zone==2?colC:colA;float rough=.62,spec=.028;
if(kind<.5){if(zone==1)c=vec3(.82);else if(zone==2)c=colB;else if(zone==3)c=colA*vec3(.82,.55,.55);else{vec2 q=vec2(b.x+b.z*.7,b.y);
   c=colA*(.93+.09*no(q*38.)+.05*no(q*140.)+.04*no(q*520.));
   c*=mix(vec3(1.),vec3(1.07,.97,.95),smoothstep(.45,.75,no(q*11.)));
   float hy=b.y-headY;c*=1.-.14*smoothstep(-.075,-.11,hy)*smoothstep(-.19,-.13,hy);}
   rough=.44;spec=zone==0?.07:.12;}
else if(kind<1.5){float e=x.x,s=x.y,t=x.z,ca=cos(s),sa=sin(s),g=1.;
 if(pat==1){if(e<.016)c=colB;if(line(e-.021,.0025)>.5)c=colC;if(zone==0&&abs(ca)>.95&&t<.7)c=abs(ca)>.975?colB:colC;}
 if(pat==2){if(e<.011||(e>.017&&e<.028))c=colB;if(abs(ca)>.975&&zone!=1&&ca*ca>.95)c=colB;}
 if(pat==3||pat==6){if(e<.014)c=colB;c*=1.-.25*line(e-.022,.001);}
 if(pat==4){if(fract(b.y*13.)>.55)c=colB;if(e<.012)c=colC;}
 if(pat==5){if(e<.012||zone==1)c=colB;float f=step(0.,bn.z)*step(decalTop-.09,b.y);if(f>.5){c*=1.-.3*line(abs(b.x)-.014,.001);for(int i=0;i<3;i++)if(length(vec2(b.x,b.y-(decalTop+.055-float(i)*.04)))<.006)c=colC;}}
 if(pat==7){if(abs(ca)>.93)c=mix(colA,colB,.55);c*=1.-.3*line(abs(ca)-.93,.006);if(e<.012)c=colB;}
 if(pat==8){if(e<.028&&zone!=1){c=colB;g*=.85+.15*step(.5,fract(s*28.));}if(bn.z>0.&&zone==0){if(abs(b.x)<.005)c=vec3(.75);c*=1.-.4*line(abs(b.x)-.01,.0012);}if(zone==3&&ca*ca>.9)c=colB;if(zone==0&&abs(b.y-decalTop-.01)<.014)c=colB;}
 if(pat==9){if(zone==3)c=colB;if(e<.03){c=colA;if(abs(e-.015)<.005)c=colC;g*=.86+.14*step(.5,fract(s*26.));}if(zone==1&&abs(fract(t*40.)-.5)<.15)c=colC;if(zone==0&&bn.z>0.){c*=1.-.3*line(b.x,.001);if(length(vec2(b.x-.012,mod(b.y,.085)-.04))<.0065&&b.y<decalTop+.03)c=vec3(.85);}}
 if(pat==10){if(e<.028&&zone!=1){g*=.8+.2*step(.5,fract(s*30.));}if(zone==0&&bn.z>.3){float py=b.y-(decalTop-.34),w=.125-max(0.,py)*.45;if(py>-.02&&py<.11&&abs(b.x)<w){g*=.93;if(w-abs(b.x)<.005||py>.104)g*=.7;}}}
 if(pat==11){g*=.86+.2*no(vec2((b.x+b.y)*420.,(b.x-b.y)*60.))+.16*smoothstep(.6,.0,abs(t-.25)*3.)*max(0.,sa);
   float seam=max(line(abs(ca)-.995,.0015),line(e-.02,.001));if(zone==0){if(e<.03)seam=max(seam,line(e-.03,.001));if(bn.z>0.)seam=max(seam,line(b.x-.02*step(.2,t),.0009));else seam=max(seam,line(max(abs(abs(b.x)-.07)-.036,abs(t-.13)-.06),.0012));}c=mix(c,colB,seam*.85);}
 if(pat==12){c*=1.-.3*line(abs(ca)-.99,.002);if(zone==1){c=colA*.92;g*=1.-.35*line(fract(b.y*11.)-.5,.03);}if(zone==0&&e<.035)c=colB;}
 if(pat==13){g*=.9+.2*no(b.xy*260.+b.z*90.);if(e<.04){c=colB;g*=.85+.15*step(.5,fract(s*24.));}if(zone==0&&bn.z>0.&&abs(abs(b.x)-.016)<.003&&t>.15)c=colC;}
 if(pat==14){if(zone==3&&abs(ca)>.965)c=colB;if(zone==3&&abs(ca)>.99)c=colC;if(e<.045){c=colA*.8;g*=.85+.15*step(.5,fract(s*24.));}}
 if(pat==15){if(zone==3){if(abs(ca)>.95)c=colB;if(abs(ca)>.985)c=colC;if(e<.016)c=colB;}if(zone==1)c=colB;if(zone==0&&e<.028){g*=.82+.14*step(.5,fract(s*40.));}if(zone==0&&bn.z>0.&&abs(abs(b.x)-.012-(e-.03)*.15)<.0025&&e>.02&&e<.11)c=colC;}
 if(pat==16||pat==22||pat==23){rough=.4;spec=.05;if(zone==0){float y=b.y,side=abs(s);
   if(y<.027){c=pat==23?colB:vec3(.93);g*=1.-.3*line(y-.019,.001);if(y<.008){c=pat==23?colB*.6:colC;g*=.8+.2*step(.5,fract(t*55.));}}
   else{if(t>.14||t<-.06)g*=.82;g*=1.-.35*max(line(t-.14+s*s*9.,.0012),line(y-.04,.0009));
    if(pat==16&&side>.03&&abs(y-.048-(t+.02)*(t+.02)*2.2)<.008&&t>-.06&&t<.12)c=colB;
    if(pat==22){g*=.85+.25*no(vec2(s*700.,t*700.+y*500.));if(abs(y-.04)<.007)c=colB;}
    if(side<.024&&t>.012&&t<.12&&bn.y>.25){c=mix(colA,vec3(0),.25);float l=abs(fract(t*48.+side*9.)-.5);if(l<.2)c=pat==23?colC:vec3(.95);if(abs(side-.022)<.003)c=colB;}}}
  else{c=colA;if(e<.022){c=colB;g*=.9;}}}
 if(pat==25){rough=.4;spec=.05;float aa=fwidth(e*0.+s)+.02;c=mix(colB,colA,smoothstep(-aa,aa,s));c=mix(c,colC,smoothstep(-.1,.1,t));g*=1.-.35*line(s,.06);if(!gl_FrontFacing)g*=.45;}
 if(pat==17){g*=.82+.18*step(.35,fract(s*22.));if(abs(e-.022)<.005)c=colB;if(abs(e-.038)<.004)c=colC;}
 if(pat==18){g*=1.-.4*line(sin(s*3.),.02)*step(0.,.999-t);if(zone==2)c=colC;if(e<.008&&zone!=1)c=colB;if(zone==0&&bn.z>.6&&abs(b.y-headY-.095)<.014&&abs(b.x)<.022)c=colB;}
 if(pat==19){g*=.72+.28*smoothstep(-.6,.6,sin(s*64.));if(zone==1)c=colA*.9;}
 if(pat==20){rough=.18;spec=.6;g=1.+.25*no(b.xy*300.);}
 if(pat==21){if(sa>.55&&abs(t-.51)<.055){g*=.8+.2*step(.5,fract(t*70.));}if(e<.008)c=colB;}
 if(pat==24){g*=.9+.16*sin(s*9.+t*14.)*sin(t*22.);rough=.25;spec=.12;}
 if(dripOn>.5){vec3 base=c;vec2 dx=dFdx(b.xy),dy=dFdy(b.xy);float u=fract(s/6.2831853),pelvis=decalTop-(headY-decalTop)*0.;
   if(dripOn>2.5){if(zone==0){float h=b.y/.9;c=textureGrad(drip,vec2((t+.1)/.33,(1.-h/.14)*.5),dx*3.,dy*3.).rgb;
       if(side_(s)<.024&&t>.012&&t<.12&&bn.y>.25){float l=abs(fract(t*48.+abs(s)*9.)-.5);c=l<.2?colC:c*.6;}if(h<.008)g*=.75;}else c=zone==2?colC:colA;rough=.4;spec=.05;}
   else if(dripOn>1.5){c=textureGrad(drip,vec2(u,clamp((decalTop-.33-b.y)/1.12,.004,.996)*.5),dx*.45,dy*.45).rgb;}
   else{c=textureGrad(drip,vec2(u,clamp((decalTop+.13-b.y)/.66,.004,.996)*.5),dx*.75,dy*.75).rgb;
     if(zone==0&&abs(bn.z)>.3){bool fr=bn.z>0.;vec2 q=vec2(.5+(fr?b.x:-b.x)/(fr?.34:.36),(decalTop+(fr?.07:.09)-b.y)/(fr?.4:.44));
       if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 pr=textureGrad(drip,vec2(q.x*.5+(fr?0.:.5),.5+q.y*.5),dx*1.6,dy*1.6);c=mix(c,pr.rgb,pr.a*smoothstep(.2,.4,abs(bn.z)));}}
     if(e<.01)c*=.7;}}
 if(fabric<.5)g*=.95+.1*no(vec2(b.x+b.z,b.y)*240.);
 else if(fabric<1.5){vec2 h=fract(vec2(b.x+b.z,b.y)*150.)-.5;float fade=clamp(1.-fwidth(b.y*150.)*2.,0.,1.);g*=1.+(.05-.22*smoothstep(.34,.18,length(h)))*fade;rough=.45;spec=.05;}
 else if(fabric<2.5){rough=.14;spec=.14;}
 else g*=.9+.16*step(.5,fract((b.y*1.6+abs(fract((b.x+b.z)*34.)-.5)*.04)*70.))*clamp(1.-fwidth(b.y*110.)*1.5,0.,1.);
 c*=g;
 if(decal>.5&&zone==0){float back=step(bn.z,-.45),front=step(.6,bn.z);vec2 u=vec2(.5+(front>.5?b.x:-b.x)/.27,(decalTop-b.y)/.3);
  if((back+front)>.5&&u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)c=mix(c,colB,texture(names,vec2(u.x*.5+(front>.5?.5:0.),u.y)).a);}
 if(!gl_FrontFacing&&pat<16&&dot(normalize(n),eye-p)<0.&&x.x<.05)c*=.75;}
else{rough=.55;spec=.05;if(zone==2)c=colC*.3+vec3(.5,.1,.1);c*=.72+.5*no(vec2(b.x*260.+b.z*190.,b.y*110.));}
// surface micro-detail: weave on cloth, grain on shoe leather, pores on skin
vec3 mq=vec3(b.x+bn.x*.001,b.y,b.z);float freq=kind<.5?260.:pat==16||pat==22||pat==23?330.:520.,fade=clamp(1.4-length(fwidth(mq))*freq*1.4,0.,1.),bump=0.;
if(fade>0.&&kind<1.5){vec2 q=vec2(mq.x+mq.z,mq.y)*freq;float h0=no(q),hx=no(q+vec2(.5,0.)),hy=no(q+vec2(0.,.5));
 if(kind>.5&&pat<16){h0=sin(q.x*3.14)*sin(q.y*3.14);hx=sin((q.x+.5)*3.14)*sin(q.y*3.14);hy=sin(q.x*3.14)*sin((q.y+.5)*3.14);}
 vec3 dpx=dFdx(p),dpy=dFdy(p),T=normalize(cross(dpy,N)+1e-5),Bt=normalize(cross(N,dpx)+1e-5);bump=h0;
 N=normalize(N+(T*(h0-hx)+Bt*(h0-hy))*(kind<.5?.14:.24)*fade);c*=1.+(h0-(kind>.5&&pat<16?0.:.5))*.07*fade;}
vec3 V=normalize(eye-p);vec3 col=shade(c,N,p,rough,spec)+c*max(dot(N,V),0.)*.3+vec3(1.,.55,.3)*pow(1.-max(dot(N,V),0.),3.)*.08;
float edge=pow(1.-max(dot(N,V),0.),2.5),warm=(1.-NIGHT);
if(kind<.5){float wrap=clamp((dot(N,SUN)+.6)/1.6,0.,1.)*(1.-max(dot(N,SUN),0.));col+=c*vec3(.55,.16,.07)*wrap*.5*warm+SUNCOL*vec3(1.,.62,.42)*edge*.2*warm;}
else col+=SUNCOL*edge*.1*warm*max(dot(-V,SUN)*.5+.5,0.);
o=vec4(col,0);}`);
function upload(m){if(!m)return null;const vao=gl.createVertexArray(),vb=gl.createBuffer(),ib=gl.createBuffer();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.v),gl.STATIC_DRAW);
 [3,3,3,2,3,3,3,3,3,3,3].reduce((off,n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,128,off*4);return off+n},0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.ix),gl.STATIC_DRAW);gl.bindVertexArray(null);
 return{vao,count:m.ix.length,free(){gl.deleteVertexArray(vao);gl.deleteBuffer(vb);gl.deleteBuffer(ib)}}}
function createCharacter(){
 const nameCanvas=document.createElement('canvas');nameCanvas.width=512;nameCanvas.height=256;
 gl.activeTexture(gl.TEXTURE4);const nameTex=tex(gl.TEXTURE_2D,gl.LINEAR);gl.activeTexture(gl.TEXTURE0);
 let parts=[],P=null,D=null,hide=0,sp=null,sv=[0,0,0],st_=0;
 return{get dims(){return D},get hide(){return hide},get triangles(){return parts.reduce((s,q)=>s+q.gpu.count/3,0)},get drawCalls(){return parts.length},
  build(p){P=p;D=dimensions(p.body);for(const q of parts)q.gpu.free();parts=[];hide=0;
   const push=(m,info)=>{const gpu=upload(m);if(gpu)parts.push({gpu,...info})};
   push(bodyMesh(D),{kind:0,body:true});push(headMesh(D,DATA.faces?.[P.look.face||0]),{kind:0});push(hairMesh(D,p.look.hair),{kind:2,hair:true});
   for(const slot of['socks','bottom','top','shoes','sleeve','head','extra']){const id=p.equipped[slot];if(!id||id=='none')continue;const g=garment(D,slot,id,p.equipped);hide|=g.hide;if(slot=='shoes'&&g.mesh&&!g.mesh.fit){g.mesh.fit=1;const v=g.mesh.v,L=bodyParts(D).limbs;for(let i=0;i<v.length;i+=32)if(v[i+1]<.14*D.k){const a=L[v[i]*L[1].an[0]>0?1:-1].an;v[i]=a[0]+(v[i]-a[0])*.88;v[i+1]*=.9;v[i+2]=a[2]+(v[i+2]-a[2])*.82}}
if(slot!='shoes'&&g.mesh&&!g.mesh.puffed){g.mesh.puffed=1;const v=g.mesh.v;for(let i=0;i<v.length;i+=32)for(let k=0;k<3;k++)v[i+k]+=v[i+3+k]*.004}const art=DATA.clothing[slot][id]?.drip?(slot=='shoes'?3:slot=='bottom'?2:1):0;if(DATA.clothing[slot][id]?.colors){p.colors[id]||=[...DATA.clothing[slot][id].colors];p.fabrics[id]??=DATA.clothing[slot][id].fabric}push(g.mesh,{kind:1,id,art,pat:art?-1:g.pat,decal:slot=='top'&&TOPS[id]?.num?1:0})}
   this.paintNames()},
  dispose(){for(const q of parts)q.gpu.free();parts=[];gl.deleteTexture(nameTex)},
  paintNames(){const x=nameCanvas.getContext('2d');x.clearRect(0,0,512,256);x.fillStyle='#fff';x.textAlign='center';x.textBaseline='middle';const f=s=>`900 ${s}px "Big Shoulders Display",Impact,sans-serif`;
   x.font=f(46);x.fillText(P.name,128,42,236);x.font=f(150);x.fillText(P.number,128,156);x.font=f(120);x.fillText(P.number,384,120);
   gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,nameTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,nameCanvas);gl.activeTexture(gl.TEXTURE0)},
  draw(cam,bones,tint){castShadow(cam,bones,light=>this.draw(light,bones,tint));skinProg.use({VP:cam.VP,eye:cam.eye,body:[D.muscle+.3,D.fat],face:DATA.face.map((k,i)=>clamp(P.face[k]+(DATA.faces?.[P.look.face||0]?.m[i]||0),-1,1)),decalTop:D.pelvis+.47*D.k,headY:D.head});
   const hat={snapback:[.05,.08],backcap:[.035,-.08],beanie:[.02,.35],durag:[.014,.4]}[P.equipped.head]||[-2,0];
   const Hy=D.head,t=[0,1,2].map(i=>bones[36+i]*Hy+bones[44+i]),now=performance.now(),dt=min(.033,(now-st_)/1000);st_=now;
   if(!sp||hypot(t[0]-sp[0],t[2]-sp[2])>1){sp=[...t];sv=[0,0,0]}
   for(let i=0;i<3;i++){sv[i]+=((t[i]-sp[i])*140-sv[i]*9)*dt;sp[i]+=sv[i]*dt}
   const sway=[0,1,2].map(i=>clamp(sp[i]-t[i],-.11,.11));
   gl.uniformMatrix4fv(skinProg.loc('bones[0]'),false,bones);gl.uniform1i(skinProg.loc('names'),4);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,nameTex);gl.activeTexture(gl.TEXTURE0);
   for(const q of parts){let c;
    if(q.kind==0){const s=hex(P.look.skin);c=[s,hex(P.look.hairColor),s]}else if(q.kind==2){const h=hex(P.look.hairColor);c=[h,h,h]}
    else c=(tint?.[q.id]||P.colors[q.id]).map(hex);
    if(q.art){const t=DripArt.texture(q.id,tint?.[q.id]||P.colors[q.id]);gl.activeTexture(gl.TEXTURE7);gl.bindTexture(gl.TEXTURE_2D,t);gl.activeTexture(gl.TEXTURE0)}
    gl.uniform1i(skinProg.loc('drip'),7);gl.uniform1f(skinProg.loc('dripOn'),q.art||0);
    skinProg.use({sway,hairY:q.hair?Hy:0,colA:c[0],colB:c[1],colC:c[2],fabric:q.kind==1?P.fabrics[q.id]:0,kind:q.kind,decal:q.decal?1:0,hat});
    gl.uniform1i(skinProg.loc('pat'),q.pat||0);
    gl.uniform1i(skinProg.loc('hide'),q.body?hide:0);gl.bindVertexArray(q.gpu.vao);gl.drawElements(gl.TRIANGLES,q.gpu.count,gl.UNSIGNED_INT,0)}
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
 const hb=[0,D.top+.06,0],neck=onChest(hb),Rh=mmul(Rc,mmul(axisAngle(Yv,q.headYaw),mmul(axisAngle(X,q.headPitch-q.lean*.65),axisAngle(Z,q.headRoll||0))));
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
  const[kn,an]=ik(hip,foot.p,D.legU,D.legL,rot(Y,[mx*.28+(foot.kx||0),foot.ky||0,1+(foot.kz||0)]));
  const Rt=mmul(align(rot(Y,sub(L.kn,L.hip)),sub(kn,hip)),Y),Rs=mmul(align(rot(Rt,sub(L.an,L.kn)),sub(an,kn)),Rt);
  set(l,Rt,hip,L.hip);set(l+1,Rs,kn,L.kn);set(l+2,mmul(Y,mmul(axisAngle(Yv,mx*.12+(foot.yaw||0)),mmul(axisAngle(X,foot.pitch||0),axisAngle(Z,foot.roll||0)))),an,L.an);J.legs[i]=[hip,kn,an]});
 J.bones=out;return J}

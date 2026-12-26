'use strict';
// Environment from the original game: sky, clipmap terrain, town, court, post process.
const canvas=document.getElementById('c');
const gl=canvas.getContext('webgl2',{antialias:false});
if(!gl){document.body.textContent='This game needs WebGL 2.';throw new Error('no webgl2')}
const sun=(v=>v.map(a=>a/hypot(...v)))([-.25,.2,-1]);
const H=`#version 300 es
precision highp float;precision highp int;
const vec3 SUN=vec3(${sun});
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,H+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));
const U={},loc=k=>U[k]!==undefined?U[k]:(U[k]=gl.getUniformLocation(p,k));
return{loc,use(u){gl.useProgram(p);for(const k in u){const l=loc(k),x=u[k];if(typeof x=='number')gl.uniform1f(l,x);else if(x.length==9)gl.uniformMatrix3fv(l,false,x);else if(x.length==16)gl.uniformMatrix4fv(l,false,x);else gl['uniform'+x.length+'fv'](l,x)}}}}
const quad=`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,0,1);}`;
// Rayleigh single scattering, baked once into the environment cubemap
const bake=prog(quad,`in vec2 v;out vec4 o;uniform float face;
const vec3 B=vec3(.0058,.0135,.0331);
float exitT(vec3 p,vec3 d){float b=dot(p,d);return -b+sqrt(b*b-dot(p,p)+6471.*6471.);}
void main(){float s=v.x,t=v.y;int f=int(face);
vec3 d=normalize(f==0?vec3(1,-t,-s):f==1?vec3(-1,-t,s):f==2?vec3(s,1,t):f==3?vec3(s,-1,-t):f==4?vec3(s,-t,1):vec3(-s,-t,-1));
vec3 r=normalize(vec3(d.x,max(d.y,.01),d.z)),p=vec3(0,6371.2,0),sum=vec3(0);float ds=exitT(p,r)/16.,od=0.;
for(int i=0;i<16;i++){vec3 q=p+r*ds*(float(i)+.5);float rho=exp(-(length(q)-6371.)/8.)*ds;od+=rho;
 float ls=exitT(q,SUN)/6.,os=0.;for(int j=0;j<6;j++)os+=exp(-max(length(q+SUN*ls*(float(j)+.5))-6371.,0.)/8.)*ls;
 sum+=rho*exp(-B*(od+os));}
float mu=dot(r,SUN);vec3 col=22.*sum*B*.0597*(1.+mu*mu)+vec3(1,.5,.2)*pow(max(mu,0.),24.)*.5;
col=1.-exp(-col*1.6);if(d.y<0.)col=mix(col,vec3(.16,.11,.12),min(-d.y*5.,1.));o=vec4(col,1);}`);
const sky=prog(quad,`in vec2 v;out vec4 o;uniform samplerCube env;uniform vec3 F,R,U;
void main(){vec3 d=normalize(F+R*v.x+U*v.y);float m=dot(d,SUN);
o=vec4(textureLod(env,d,0.).rgb+vec3(1,.85,.55)*smoothstep(.9992,.9996,m),1);gl_FragDepth=.999999;}`);
const lit=`uniform samplerCube env;uniform vec3 eye;
vec3 shade(vec3 a,vec3 n,vec3 p,float rough,float spec){vec3 V=normalize(eye-p);
vec3 diff=textureLod(env,n,6.).rgb*.9+vec3(1.,.62,.36)*max(dot(n,SUN),0.)*1.1;
vec3 sp=textureLod(env,reflect(-V,n),rough*6.).rgb;float fr=spec+(1.-spec)*pow(1.-max(dot(n,V),0.),5.)*(1.-rough);
return a*diff+sp*fr;}
vec3 haze(vec3 c,vec3 p){vec3 d=p-eye;return mix(c,textureLod(env,normalize(vec3(d.x,abs(d.y)*.2+.02,d.z)),3.).rgb,1.-exp(-length(d)*.0022));}`;
// Geometry clipmap terrain with texture splatting
const ter=prog(`uniform mat4 VP;uniform sampler2D hm;uniform vec2 ctr;uniform float cell;out vec3 p,n;
float ht(vec2 w){vec2 q=clamp((w+256.)/2.,vec2(0),vec2(254.9));ivec2 i=ivec2(q);vec2 f=fract(q);
return mix(mix(texelFetch(hm,i,0).r,texelFetch(hm,i+ivec2(1,0),0).r,f.x),mix(texelFetch(hm,i+ivec2(0,1),0).r,texelFetch(hm,i+1,0).r,f.x),f.y);}
void main(){vec2 g=vec2(gl_VertexID%65,gl_VertexID/65)-32.;vec2 w=ctr+g*cell;
float m=clamp((max(abs(g.x),abs(g.y))-24.)/7.,0.,1.);w=mix(w,floor(w/(cell*2.)+.5)*cell*2.,m);
p=vec3(w.x,ht(w),w.y);n=normalize(vec3(ht(w-vec2(2,0))-ht(w+vec2(2,0)),4.,ht(w-vec2(0,2))-ht(w+vec2(0,2))));gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n;out vec4 o;uniform vec2 ic;uniform float ih;
void main(){if(max(abs(p.x-ic.x),abs(p.z-ic.y))<ih)discard;vec3 N=normalize(n);float g=no(p.xz*1.7)*.5+no(p.xz*.23)*.5,sl=1.-N.y;
float rock=smoothstep(.12,.3,sl+g*.08),sand=smoothstep(3.,.5,p.y+g*3.),snow=smoothstep(22.,28.,p.y+g*6.)*(1.-rock*.5);
vec3 a=mix(vec3(.13,.24,.08),vec3(.26,.32,.1),g);a=mix(a,vec3(.5,.37,.22)*(.8+g*.4),sand);
a=mix(a,vec3(.29,.22,.2)*(.6+no(vec2(p.y*2.,p.x*.2))*.8),rock);a=mix(a,vec3(.85,.86,.92),snow);
o=vec4(haze(shade(a,N,p,.9,.02),p),0);}`);
// Objects: court, ball, hoop and interior-mapped buildings
const obj=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;uniform mat4 VP;uniform vec3 P,S;uniform mat3 M;out vec3 p,n,l;
void main(){l=a;p=P+M*(a*S);n=M*(nn/S);gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n,l;out vec4 o;uniform float id;uniform vec3 P,S,ball,col,pl,pl2;
float ln(float d){return 1.-smoothstep(.03,.05,abs(d));}
void main(){vec3 N=normalize(n),c;
if(id<.5){vec3 a=mix(vec3(.55,.29,.13),vec3(.66,.38,.17),hs(floor(p.xz*vec2(5,.8))));vec2 h=p.xz-vec2(0,-6);
 if(abs(p.x)<2.45&&h.y<5.4&&h.y>-1.2)a=vec3(.12,.2,.38);
 float w=max(ln(abs(p.x)-2.45)*step(h.y,5.4),ln(h.y-5.4)*step(abs(p.x),2.45));
 w=max(w,max(ln(length(h-vec2(0,5.4))-1.8),ln(length(h)-6.6)*step(0.,h.y)));w=max(w,max(ln(abs(p.x)-7.),ln(h.y+1.2)));
 a=mix(a,vec3(.9),w);c=shade(a,N,p,.25,.04)*(1.-.55*smoothstep(.5,.1,length(p.xz-ball.xz))/(1.+ball.y*.4))*(1.-.5*smoothstep(.8,.2,length(p.xz-pl.xz)))*(1.-.5*smoothstep(.8,.2,length(p.xz-pl2.xz)));}
else if(id<1.5)c=shade(vec3(.9,.2,.04),N,p,.35,.1);
else if(id<2.5){float seam=min(min(abs(l.x),abs(l.y)),abs(abs(l.x)-.62-.2*l.y*l.y));
 c=shade(mix(vec3(.04),vec3(.85,.3,.04)*(.85+.3*no(l.xy*60.+l.z*40.)),smoothstep(.025,.06,seam)),N,p,.6,.04);}
else if(id<3.5){vec2 q=p.xy-vec2(0,3.45);float w=max(ln(abs(q.x)-.86)*step(abs(q.y),.52),ln(abs(q.y)-.52)*step(abs(q.x),.86));
 w=max(w,max(ln(abs(q.x)-.3)*step(abs(q.y+.2),.22),ln(abs(q.y+.2)-.22)*step(abs(q.x),.3)));c=shade(mix(vec3(.25,.3,.36),vec3(.95),w),N,p,.05,.15);}
else if(id<4.5){ /* interior mapping */
 vec3 rs=vec3(1.6),org=P-S*.5,d=normalize(p-eye)/rs,q=(p-org)/rs-N*.001,cl=floor(q),f=q-cl;
 vec3 t=(step(0.,d)-f)/d;float tm=min(min(t.x,t.y),t.z);vec3 x=f+d*tm;float r=hs(cl.xz+cl.y*17.+P.x);
 vec3 wall=.35+.4*vec3(hs(vec2(r,1)),hs(vec2(r,2)),hs(vec2(r,3)));
 vec3 room=tm==t.y?(d.y<0.?vec3(.25,.14,.08):vec3(.8)):wall*(tm==t.x?.75:1.);
 if(tm!=t.y&&x.y<.3&&abs((tm==t.x?x.z:x.x)-.5)<.3)room*=.35;
 if(tm==t.y&&d.y>0.&&length(x.xz-.5)<.15)room=vec3(2);
 room*=r>.45?vec3(1.15,.85,.5):vec3(.13,.14,.2);
 vec2 u=abs(N.x)>.5?f.zy:f.xy;bool glass=abs(N.y)<.5&&abs(u.x-.5)<.38&&abs(u.y-.52)<.32;
 c=glass?room+textureLod(env,reflect(normalize(p-eye),N),1.).rgb*.18:shade(vec3(.3,.2,.19)+.12*hs(P.xz),N,p,.8,.02);c=haze(c,p);}
else if(id>5.5)c=shade(col,N,p,.65,.03);
else c=shade(vec3(.12,.11,.14),N,p,.3,.1);
o=vec4(c,0);}`);
// Crepuscular rays plus a depth of field pass used by the menu camera
const post=prog(quad,`in vec2 v;out vec4 o;uniform sampler2D t,dt;uniform vec2 sp,px;uniform float k,focus,blur,nr,fr;
float depthAt(vec2 u){float z=texture(dt,u).r*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}
float coc(float d){return clamp((abs(d-focus)-.7)/(d+1.),0.,1.)*blur;}
void main(){vec2 u=v*.5+.5,d=(sp-u)/48.;vec3 r=vec3(0);float w=1.;vec2 q=u+d*hs(u*913.);
for(int i=0;i<48;i++){q+=d;vec4 s=texture(t,q);r+=s.rgb*s.a*smoothstep(.45,0.,length((q-sp)*vec2(1,.8)))*w;w*=.965;}
vec3 base=texture(t,u).rgb;
if(blur>0.){float cd=depthAt(u),c=coc(cd),tot=1.;
 for(int i=1;i<32;i++){float a=float(i)*2.39996,rad=sqrt(float(i)/32.)*blur;vec2 q2=u+vec2(cos(a),sin(a))*rad*px;
  float sd=depthAt(q2),sc=coc(sd);if(sd>cd)sc=min(sc,c);float wt=smoothstep(rad-1.,rad+1.,sc);
  vec3 s=texture(t,q2).rgb;base+=mix(base/tot,s,wt)*1.;tot+=1.;}
 base/=tot;}
o=vec4(base+r*vec3(1.,.72,.42)*.06*k,1);}`);
// Hydraulic erosion: droplets carry sediment downhill
const N=256,hm=new Float32Array(N*N);
const vn=(x,y)=>{const i=floor(x),j=floor(y),f=x-i,g=y-j,r=(a,b)=>{const s=sin(a*127.1+b*311.7)*43758.5;return s-floor(s)},u=f*f*(3-2*f),w=g*g*(3-2*g);return(r(i,j)*(1-u)+r(i+1,j)*u)*(1-w)+(r(i,j+1)*(1-u)+r(i+1,j+1)*u)*w};
const sm=(a,b,x)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
for(let y=0;y<N;y++)for(let x=0;x<N;x++){let s=0,a=.55,f=1/48;for(let o=0;o<5;o++){s+=a*vn(x*f,y*f);a*=.5;f*=2.1}hm[y*N+x]=s*s*55}
for(let d=0;d<45000;d++){let x=random()*(N-2),y=random()*(N-2),dx=0,dy=0,v=1,w=1,s=0;
for(let t=0;t<32;t++){const i=x|0,j=y|0,f=x-i,g=y-j,k=j*N+i,a=hm[k],b=hm[k+1],C=hm[k+N],D=hm[k+N+1],h0=(a*(1-f)+b*f)*(1-g)+(C*(1-f)+D*f)*g;
dx=dx*.1-((b-a)*(1-g)+(D-C)*g)*.9;dy=dy*.1-((C-a)*(1-f)+(D-b)*f)*.9;const L=hypot(dx,dy);if(!L)break;x+=dx/L;y+=dy/L;if(x<0||y<0||x>=N-1||y>=N-1)break;
const I=x|0,J=y|0,F=x-I,G=y-J,K=J*N+I,dh=(hm[K]*(1-F)+hm[K+1]*F)*(1-G)+(hm[K+N]*(1-F)+hm[K+N+1]*F)*G-h0,cap=max(-dh,.02)*v*w*4;
let e; if(s>cap||dh>0){e=-(dh>0?min(dh,s):(s-cap)*.3)}else e=min((cap-s)*.3,-dh);s+=e;
hm[k]-=e*(1-f)*(1-g);hm[k+1]-=e*f*(1-g);hm[k+N]-=e*(1-f)*g;hm[k+N+1]-=e*f*g;v=Math.sqrt(max(0,v*v-dh*4));w*=.98}}
for(let y=0;y<N;y++)for(let x=0;x<N;x++){const X=x*2-256,Z=y*2-256,r=hypot(X,Z),sunny=Z<0?sm(10,70,Math.abs(X-.25*Z)):1;hm[y*N+x]=-.15+max(0,hm[y*N+x])*sm(46,130,r)*(.35+.65*sunny)}
const tex=(t,p)=>{const o=gl.createTexture();gl.bindTexture(t,o);for(const k of['MIN_FILTER','MAG_FILTER'])gl.texParameteri(t,gl['TEXTURE_'+k],p);gl.texParameteri(t,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(t,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return o};
gl.activeTexture(gl.TEXTURE1);tex(gl.TEXTURE_2D,gl.NEAREST);gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,N,N,0,gl.RED,gl.FLOAT,hm);
// Image based lighting: cubemap mips stand in for prefiltered irradiance
gl.activeTexture(gl.TEXTURE0);const env=tex(gl.TEXTURE_CUBE_MAP,gl.LINEAR),fb=gl.createFramebuffer();
for(let f=0;f<6;f++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,0,gl.RGBA,64,64,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,64,64);
for(let f=0;f<6;f++){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,env,0);bake.use({face:f});gl.drawArrays(gl.TRIANGLES,0,3)}
gl.generateMipmap(gl.TEXTURE_CUBE_MAP);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
// Wave function collapse: district heights may differ by one step between neighbours
const W=10,dom=Array(100).fill(15),done=[],town=[];
const bits=m=>[0,1,2,3].filter(t=>m>>t&1);
function spread(s){const q=[s];while(q.length){const k=q.pop(),x=k%W,y=k/W|0;let ok=0;for(const t of bits(dom[k]))ok|=(7<<t>>1)&15;
for(const[a,b]of[[x+1,y],[x-1,y],[x,y+1],[x,y-1]])if(a>=0&&b>=0&&a<W&&b<W){const j=b*W+a,m=dom[j]&ok;if(m!=dom[j]){dom[j]=m;q.push(j)}}}}
for(let k=0;k<100;k++){const X=(k%W)*8-36,Z=(k/W|0)*8-36;if((Math.abs(X)<14&&Math.abs(Z)<16)||(Z<0&&Math.abs(X-.25*Z)<8)||Z>8){dom[k]=1;spread(k)}}
for(;;){const open=[...dom.keys()].filter(k=>!done[k]);if(!open.length)break;open.sort((a,b)=>bits(dom[a]).length-bits(dom[b]).length||random()-.5);
const k=open[0],o=bits(dom[k]).flatMap(t=>Array([3,4,3,2][t]).fill(t)),t=o[random()*o.length|0];dom[k]=1<<t;done[k]=1;spread(k);
if(t)town.push([(k%W)*8-36,(k/W|0)*8-36,[0,4.8,8,12.8][t]])}
function mesh(v,ix){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return[a,ix.length]}
function grid(a,b,f){const v=[],ix=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)v.push(...f(i/a,j/b));for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;ix.push(k,k+a+1,k+1,k+1,k+a+1,k+a+2)}return mesh(v,ix)}
const cv=[],ci=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const b=cv.length/6;for(const[u,w]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[a]=s/2;p[(a+1)%3]=u/2;p[(a+2)%3]=w/2;n[a]=s;cv.push(...p,...n)}ci.push(b,b+1,b+2,b,b+2,b+3)}
const cube=mesh(cv,ci),sphere=grid(32,20,(u,v)=>{const a=u*2*PI,b=v*PI,p=[sin(b)*cos(a),cos(b),sin(b)*sin(a)];return[...p,...p]});
const RR=.27,BR=.13,rim=grid(40,8,(u,v)=>{const a=u*2*PI,b=v*2*PI,n=[cos(a)*cos(b),sin(b),sin(a)*cos(b)];return[cos(a)*RR+n[0]*.022,n[1]*.022,sin(a)*RR+n[2]*.022,...n]});
const flat=grid(64,64,()=>[0,0,0,0,0,0]);
const scene=tex(gl.TEXTURE_2D,gl.LINEAR),depthTex=(gl.activeTexture(gl.TEXTURE3),tex(gl.TEXTURE_2D,gl.NEAREST)),out=gl.createFramebuffer();
gl.activeTexture(gl.TEXTURE0);
let cw=0,ch=0;
function resizeTargets(w,h){cw=canvas.width=w;ch=canvas.height=h;
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,scene);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,scene,0);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,depthTex,0)}
const hoop=[0,3.05,-5.9];
const identity3=[1,0,0,0,1,0,0,0,1];
function drawObj(mm,p,S,id,M=identity3,col=[1,1,1],mode=gl.TRIANGLES){obj.use({P:p,S,id,M,col});gl.bindVertexArray(mm[0]);gl.drawElements(mode,mm[1],gl.UNSIGNED_SHORT,0)}
function makeCamera(eye,look,tn,as,shift){
 const F=norm(sub(look,eye)),R=norm(cross(F,[0,1,0])),U=cross(R,F),f=1/tn,nr=.1,fr=1200,A=(fr+nr)/(nr-fr),B=2*fr*nr/(nr-fr),fa=f/as;
 const ex=dot(R,eye),ey=dot(U,eye),ez=dot(F,eye),[sx,sy]=shift;
 const VP=[fa*R[0]+sx*F[0],f*U[0]+sy*F[0],-A*F[0],F[0], fa*R[1]+sx*F[1],f*U[1]+sy*F[1],-A*F[1],F[1], fa*R[2]+sx*F[2],f*U[2]+sy*F[2],-A*F[2],F[2], -fa*ex-sx*ez,-f*ey-sy*ez,A*ez+B,-ez];
 return{eye,F,R,U,VP,tn,as,shift,nr,fr,
  project(p){const x=VP[0]*p[0]+VP[4]*p[1]+VP[8]*p[2]+VP[12],y=VP[1]*p[0]+VP[5]*p[1]+VP[9]*p[2]+VP[13],w=VP[3]*p[0]+VP[7]*p[1]+VP[11]*p[2]+VP[15];return w>0?[(x/w+1)/2*innerWidth,(1-y/w)/2*innerHeight]:null}}}
function drawWorld(cam,shadow){
 const{eye,F,R,U,VP,tn,as,shift}=cam;
 gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,cw,ch);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.bindVertexArray(null);
 sky.use({F:add(add(F,R,-shift[0]*tn*as),U,-shift[1]*tn),R:mul(R,tn*as),U:mul(U,tn)});gl.drawArrays(gl.TRIANGLES,0,3);
 ter.use({VP,eye});gl.uniform1i(ter.loc('hm'),1);
 let ic=[0,0],ih=0;for(let L=0;L<5;L++){const cell=.5*2**L,ctr=[floor(eye[0]/cell/2)*cell*2,floor(eye[2]/cell/2)*cell*2];ter.use({ctr,cell,ic,ih});gl.bindVertexArray(flat[0]);gl.drawElements(gl.TRIANGLES,flat[1],gl.UNSIGNED_SHORT,0);ic=ctr;ih=32*cell-cell*.01}
 obj.use({VP,eye,ball:shadow.ball,pl:shadow.a,pl2:shadow.b});
 drawObj(cube,[0,-.1,0],[15,.2,16],0);
 drawObj(cube,[0,1.6,-6.9],[.18,3.2,.18],5);drawObj(cube,[0,3.2,-6.68],[.14,.14,.45],5);
 drawObj(cube,[0,3.45,-6.45],[1.8,1.1,.1],3);
 for(const[x,z,ht]of town)drawObj(cube,[x,ht/2-.15,z],[6.4,ht,6.4],4)}
function present(cam,dof){
 const F=cam.F,sv=dot(sun,F),sp=[.5+.5*(dot(sun,cam.R)/sv/cam.tn/cam.as+cam.shift[0]),.5+.5*(dot(sun,cam.U)/sv/cam.tn+cam.shift[1])];
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,scene);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,depthTex);
 post.use({sp,k:sm(0,.5,sv),px:[1/cw,1/ch],focus:dof?.focus||1,blur:dof?dof.blur*ch/900:0,nr:cam.nr,fr:cam.fr});
 gl.uniform1i(post.loc('t'),2);gl.uniform1i(post.loc('dt'),3);gl.drawArrays(gl.TRIANGLES,0,3)}

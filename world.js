'use strict';
// Environment from the original game: sky, clipmap terrain, town, court, post process.
const canvas=document.getElementById('c');
// no MSAA: the scene is drawn into a texture, so edges are smoothed (FXAA) and sharpened in the finishing pass
const gl=canvas.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
if(!gl){document.body.textContent='This game needs WebGL 2.';throw new Error('no webgl2')}
// every mipmapped texture (jerseys, art, city) gets the sharpest angled-view filtering the phone has
{const an=gl&&gl.getExtension('EXT_texture_filter_anisotropic');if(an){const max=gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT),mips=gl.generateMipmap.bind(gl);
 gl.generateMipmap=t=>{mips(t);if(t==gl.TEXTURE_2D)gl.texParameterf(t,an.TEXTURE_MAX_ANISOTROPY_EXT,max)}}}
const sun=[0,1,0],sunColor=[1,.6,.35];let night=0,theme=null;
const H=`#version 300 es
precision highp float;precision highp int;precision highp sampler2DShadow;
uniform vec3 SUN,SUNCOL;uniform float NIGHT;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float no(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
`;
function prog(v,f){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(t);gl.shaderSource(o,H+s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));gl.attachShader(p,o)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));
const U={},loc=k=>U[k]!==undefined?U[k]:(U[k]=gl.getUniformLocation(p,k));
return{loc,use(u){gl.useProgram(p);let l;if(l=loc('SUN'))gl.uniform3fv(l,sun);if(l=loc('SUNCOL'))gl.uniform3fv(l,sunColor);if(l=loc('NIGHT'))gl.uniform1f(l,night);
for(const k in u){const l=loc(k),x=u[k];if(typeof x=='number')gl.uniform1f(l,x);else if(x.length==9)gl.uniformMatrix3fv(l,false,x);else if(x.length==16)gl.uniformMatrix4fv(l,false,x);else gl['uniform'+x.length+'fv'](l,x)}}}}
const quad=`out vec2 v;void main(){v=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;gl_Position=vec4(v,0,1);}`;
// Sky baked into the environment cubemap: Rayleigh scattering by day, gradient and city glow by night
const bake=prog(quad,`in vec2 v;out vec4 o;uniform float face;
const vec3 B=vec3(.0058,.0135,.0331);
float exitT(vec3 p,vec3 d){float b=dot(p,d);return -b+sqrt(b*b-dot(p,p)+6471.*6471.);}
void main(){float s=v.x,t=v.y;int f=int(face);
vec3 d=normalize(f==0?vec3(1,-t,-s):f==1?vec3(-1,-t,s):f==2?vec3(s,1,t):f==3?vec3(s,-1,-t):f==4?vec3(s,-t,1):vec3(-s,-t,-1));
vec3 col;float mu=dot(d,SUN);
if(NIGHT>.5){col=mix(vec3(.16,.09,.2),vec3(.012,.018,.055),pow(max(d.y,0.),.45))+vec3(.3,.12,.08)*pow(1.-clamp(abs(d.y),0.,1.),8.)+vec3(.35,.42,.6)*pow(max(mu,0.),90.)*.5;}
else{vec3 r=normalize(vec3(d.x,max(d.y,.01),d.z)),p=vec3(0,6371.2,0),sum=vec3(0);float ds=exitT(p,r)/16.,od=0.;
for(int i=0;i<16;i++){vec3 q=p+r*ds*(float(i)+.5);float rho=exp(-(length(q)-6371.)/8.)*ds;od+=rho;
 float ls=exitT(q,SUN)/6.,os=0.;for(int j=0;j<6;j++)os+=exp(-max(length(q+SUN*ls*(float(j)+.5))-6371.,0.)/8.)*ls;
 sum+=rho*exp(-B*(od+os));}
col=16.*sum*B*.0597*(1.+mu*mu)+SUNCOL*pow(max(mu,0.),40.)*.18;col=1.-exp(-col*1.45);
float cl=no(d.xz/(d.y+.18)*2.2)*.65+no(d.xz/(d.y+.18)*6.)*.35;col=mix(col,mix(vec3(.82,.82,.86),SUNCOL,.35),smoothstep(.56,.85,cl)*smoothstep(.02,.2,d.y)*.55);}
if(NIGHT<.5)col=mix(col,SUNCOL*vec3(1.,.86,.8),pow(1.-clamp(abs(d.y),0.,1.),5.)*(1.-smoothstep(.2,.6,SUN.y))*.55);
if(NIGHT<.5)col+=SUNCOL*(pow(max(mu,0.),600.)*1.4+pow(max(mu,0.),12.)*.1);
if(d.y<0.)col=mix(col,vec3(.13,.11,.11),min(-d.y*5.,1.));o=vec4(col,1);}`);
const sky=prog(quad,`in vec2 v;out vec4 o;uniform samplerCube env;uniform vec3 F,R,U;uniform float beach;
void main(){vec3 d=normalize(F+R*v.x+U*v.y);float m=dot(d,SUN);vec3 c=textureLod(env,d,0.).rgb;if(beach>.5)c=mix(vec3(.1,.22,.48),vec3(.008,.025,.12),smoothstep(0.,.45,d.y));
if(NIGHT>.5){vec3 g=floor(d*260.);c+=vec3(.8)*step(.9965,hs(g.xy+g.z*7.3))*smoothstep(.08,.3,d.y);c=mix(c,vec3(.85,.88,.95),smoothstep(.99955,.9997,m));}
else c+=SUNCOL*smoothstep(.9993,.9997,m)*.7;
o=vec4(c,1);gl_FragDepth=.999999;}`);
const lit=`uniform samplerCube env;uniform vec3 eye;
vec3 shade(vec3 a,vec3 n,vec3 p,float rough,float spec){vec3 V=normalize(eye-p);
vec3 diff=textureLod(env,n,6.).rgb*.95+.17+SUNCOL*max(dot(n,SUN),0.)*.9+vec3(.2,.17,.15)*max(dot(n,V),0.);
if(NIGHT>.5)for(int i=0;i<4;i++){vec3 L=vec3(i<2?-9.:9.,7.,i%2==0?-6.:6.)-p;diff+=vec3(.8,.86,1.)*max(dot(n,normalize(L)),0.)*.5/(1.+.008*dot(L,L));}
vec3 sp=textureLod(env,reflect(-V,n),rough*6.).rgb;float fr=spec+(1.-spec)*pow(1.-max(dot(n,V),0.),5.)*(1.-rough);
float rm=pow(1.-max(dot(n,V),0.),3.)*(1.-abs(n.y));
float back=pow(max(dot(-V,SUN)*.5+.5,0.),2.)*(1.-NIGHT);
return a*diff+sp*fr+SUNCOL*rm*(.22+.3*back);}
vec3 haze(vec3 c,vec3 p){vec3 d=p-eye;return mix(c,textureLod(env,normalize(vec3(d.x,abs(d.y)*.2+.02,d.z)),3.).rgb,1.-exp(-length(d)*.0028));}`;
// Geometry clipmap terrain with texture splatting (and an ocean for the beach court)
const ter=prog(`uniform mat4 VP;uniform sampler2D hm;uniform vec2 ctr;uniform float cell,hill;out vec3 p,n;
float ht(vec2 w){vec2 q=clamp((w+256.)/2.,vec2(0),vec2(254.9));ivec2 i=ivec2(q);vec2 f=fract(q);
float h=mix(mix(texelFetch(hm,i,0).r,texelFetch(hm,i+ivec2(1,0),0).r,f.x),mix(texelFetch(hm,i+ivec2(0,1),0).r,texelFetch(hm,i+1,0).r,f.x),f.y);return -.15+(h+.15)*hill;}
void main(){vec2 g=vec2(gl_VertexID%65,gl_VertexID/65)-32.;vec2 w=ctr+g*cell;
float m=clamp((max(abs(g.x),abs(g.y))-24.)/7.,0.,1.);w=mix(w,floor(w/(cell*2.)+.5)*cell*2.,m);
p=vec3(w.x,ht(w),w.y);n=normalize(vec3(ht(w-vec2(2,0))-ht(w+vec2(2,0)),4.,ht(w-vec2(0,2))-ht(w+vec2(0,2))));gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n;out vec4 o;uniform vec2 ic;uniform float ih,sea,urban,snowy;uniform vec3 g1,g2,dirt;
void main(){if(max(abs(p.x-ic.x),abs(p.z-ic.y))<ih)discard;vec3 N=normalize(n);float g=no(p.xz*1.7)*.5+no(p.xz*.23)*.5,sl=1.-N.y;
vec3 a=mix(g1,g2,g)*(.85+.3*no(p.xz*9.));
float rock=smoothstep(.12,.3,sl+g*.08),snow=smoothstep(22.,28.,p.y+g*6.)*(1.-rock*.5)*snowy;
a=mix(a,dirt*(.6+no(vec2(p.y*2.,p.x*.2))*.8),rock);a=mix(a,vec3(.85,.86,.92),snow);
float r=length(p.xz);if(urban>.5&&r<48.){vec2 s=abs(fract(p.xz/2.)-.5);a=vec3(.2,.19,.19)*(.8+.3*no(p.xz*6.))*(1.-.3*step(.485,max(s.x,s.y)));}
float rough=.9,spec=.02;
if(sea>.5&&p.z<-24.+sin(p.x*.13)*2.){float e=-24.+sin(p.x*.13)*2.-p.z;N=normalize(vec3((no(p.xz*.9)-.5)*.25,1.,(no(p.xz*.6+7.)-.5)*.35));a=mix(vec3(.08,.42,.45),vec3(.02,.14,.24),smoothstep(0.,30.,e));a=mix(vec3(.9),a,smoothstep(0.,1.6,e+no(p.xz*1.5)));rough=.12;spec=.05;}
if(sea>.5&&p.z<-24.+sin(p.x*.13)*2.){float cs=pow(1.-abs(no(p.xz*1.7)-no(p.xz*2.3+5.)),9.);a+=vec3(.12,.24,.2)*cs*(1.-smoothstep(0.,14.,-24.-p.z));}
o=vec4(haze(shade(a,N,p,rough,spec),p),0);}`);
// Objects: court, ball, hoop, facades with interior mapping, props
const obj=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;uniform mat4 VP;uniform vec3 P,S;uniform mat3 M;out vec3 p,n,l;
void main(){l=a;p=P+M*(a*S);n=M*(nn/S);gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n,l;out vec4 o;uniform float id,style,floorType;uniform vec3 P,S,ball,col,pl,pl2,floorA,floorB,paint,alt;uniform float split;
float ggx(vec3 n,vec3 V,float r){float a=r*r,a2=a*a,nh=max(dot(n,normalize(V+SUN)),0.),d=nh*nh*(a2-1.)+1.;return min(a2/(3.14159*d*d),12.)*max(dot(n,SUN),0.);}
float ln(float d){float f=min(fwidth(d),.03)*.7+.002;return 1.-smoothstep(.04-f,.04+f,abs(d));}
uniform sampler2DShadow smap;uniform mat4 LVP;uniform float shadowOn;
float mapShadow(vec3 q){vec4 s=LVP*vec4(q,1);vec3 u=s.xyz*.5+.5;if(any(lessThan(u,vec3(0)))||any(greaterThan(u,vec3(1))))return 0.;float lit_=0.;
 for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)lit_+=texture(smap,vec3(u.xy+vec2(i,j)*1.4/2048.,u.z-.0015));return 1.-lit_/9.;}
// fade fine detail out before it gets smaller than a pixel
float fine(vec2 q){return clamp(1.5-max(fwidth(q.x),fwidth(q.y))*1.5,0.,1.);}
float sh(vec3 q,vec3 c,float r){vec3 d=c-q;float t=max(dot(d,SUN),0.);return t>0.?1.-smoothstep(.5,1.5,length(d-SUN*t)/(r+t*.04)):0.;}
vec3 facade(vec3 N){
 vec3 rs=vec3(1.5,1.6,1.5),org=P-S*.5,d=normalize(p-eye)/rs,q=(p-org)/rs-N*.001,cl=floor(q),f=q-cl;
 if(abs(N.y)>.5)return shade(vec3(.14,.13,.13)*(.8+.4*no(p.xz*5.)),N,p,.9,.01);
 bool side=abs(N.x)>.5;vec2 u=side?f.zy:f.xy;float along=side?p.z:p.x,h=p.y-org.y,ground=1.-step(1.6,h);
 vec2 hw=style>1.5&&style<2.5?vec2(.47,.45):vec2(.29,.34);if(ground>.5)hw=vec2(.43,.4);
 vec2 c=vec2(u.x-.5,u.y-(ground>.5?.42:.52)),dd=abs(c)-hw;float inside=step(dd.x,0.)*step(dd.y,0.);
 float frame=step(dd.x,.045)*step(dd.y,.045)*(1.-inside);
 vec3 wall=col;
 if(style<.5){vec2 b=vec2(along*3.6+step(.5,fract(p.y*4.5))*.5,p.y*9.);vec2 m=fract(b);float mort=max(step(m.x,.06),step(m.y,.13));
  wall=mix(col*(.78+.42*hs(floor(b))),vec3(.55,.5,.45),mort*.7);}
 else if(style<1.5){vec2 m=fract(vec2(along/3.,p.y/1.6));wall=col*(.9+.2*no(vec2(along,p.y)*4.))*(1.-.25*max(step(m.x,.012),step(m.y,.025)));}
 else if(style<2.5)wall=col*.55;
 else wall=col*(.94+.12*no(vec2(along,p.y)*14.));
 wall*=1.-.2*smoothstep(.55,1.,no(vec2(along*5.,p.y*.7)))*step(style,1.5);
 if(dd.y<.13&&c.y<0.&&dd.x<.09&&dd.y>.045&&ground<.5)wall=vec3(.66,.62,.56)*(c.y<-hw.y-.1?.6:1.);
 if(S.y-h<.3)wall=mix(col,vec3(.72,.68,.6),.7)*(.8+.2*step(.12,S.y-h));
 if(ground>.5&&h>1.3)wall=.25+.55*vec3(hs(P.xz),hs(P.zx+3.),hs(P.xz+9.));
 float ao=mix(.55,1.,smoothstep(0.,2.5,p.y));
 if(inside<.5||S.y-h<.3){vec3 base=frame>.5?(style>1.5&&style<2.5?vec3(.55,.58,.62):vec3(.8,.77,.7)):wall;return shade(base,N,p,style>1.5&&style<2.5?.25:.85,.02)*ao;}
 vec3 t=(step(0.,d)-f)/d;float tm=min(min(t.x,t.y),t.z);vec3 x=f+d*tm;float r=hs(cl.xz+cl.y*17.+P.x);
 vec3 rw=.35+.4*vec3(hs(vec2(r,1)),hs(vec2(r,2)),hs(vec2(r,3)));
 vec3 room=tm==t.y?(d.y<0.?vec3(.2,.12,.08):vec3(.7)):rw*(tm==t.x?.7:.95);
 if(tm!=t.y&&x.y<.3&&abs((tm==t.x?x.z:x.x)-.5)<.3)room*=.35;
 float on=step(NIGHT>.5?.38:.82,r);room*=on>.5?vec3(1.05,.82,.52)*(NIGHT>.5?1.:.75):vec3(.07,.08,.11);
 float blind=step(hw.y-c.y,hs(vec2(r,7.))*hw.y*1.5)*step(.45,hs(vec2(r,9.)))*(1.-ground);
 room=mix(room,vec3(.6,.55,.46)*(on>.5?.9:.4)*(.85+.15*step(.5,fract(c.y*28.))),blind);
 vec3 V=normalize(p-eye);float fres=.12+.6*pow(1.-abs(dot(V,N)),3.);
 vec3 refl=textureLod(env,reflect(V,N),.5).rgb;vec3 g=mix(room,refl,style>1.5&&style<2.5?min(1.,fres+.3)*(on>.5&&NIGHT>.5?.3:1.):fres);
 g*=1.-.45*smoothstep(.07,0.,hw.y-c.y)-.25*smoothstep(.05,0.,hw.x+c.x);
 if(abs(c.x)<.012||abs(c.y-hw.y*.25)<.012&&style<1.5)g=vec3(.5,.48,.44)*.7;
 return g;}
void main(){vec3 N=normalize(n),c;
if(id<.5){vec2 h=p.xz-vec2(0,-6);vec3 a;
 if(floorType<.5){vec2 pl_=vec2(p.x*5.,p.z*.8+hs(vec2(floor(p.x*5.),3.)));a=mix(floorA,floorB,hs(floor(pl_)))*(.9+.2*no(vec2(p.x*60.,p.z*3.)))*(1.-.2*step(fract(pl_.x),.04));}
 else a=floorA*(.88+.24*no(p.xz*28.))*(.94+.12*no(p.xz*.8));
 vec2 tilt=vec2(0);float wear=0.;
 if(floorType<.5){vec2 q=vec2(p.x*5.,p.z*.8+hs(vec2(floor(p.x*5.),3.)));float fx=fract(q.x);
  float grain=no(vec2(p.x*150.+no(p.xz*vec2(6.,1.5))*9.,p.z*5.));a*=1.+(grain-.5)*.24*fine(p.xz*vec2(150.,5.));
  float seam=(1.-smoothstep(0.,.035,min(fract(q.y),1.-fract(q.y))))*fine(q*8.);a*=1.-.3*seam;
  tilt.x=(smoothstep(.09,0.,fx)-smoothstep(.91,1.,fx))*.09*fine(q*6.);}
 else{float k=fine(p.xz*60.),g1=no(p.xz*60.);a*=1.+(g1-.5)*.26*k+step(.86,hs(floor(p.xz*90.)))*.16*fine(p.xz*90.);
  tilt=vec2(no(p.xz*60.+vec2(.6,0.))-g1,no(p.xz*60.+vec2(0.,.6))-g1)*.55*k;
  float cr=abs(no(p.xz*.55+3.)+.25*no(p.xz*3.1)-.62);a*=1.-.3*(1.-smoothstep(0.,.012,cr))*step(.55,no(p.xz*.23+9.))*step(floorType,2.5);}
 wear=smoothstep(.62,.9,no(p.xz*vec2(2.3,3.7)+21.))*smoothstep(.4,.8,no(p.xz*vec2(14.,3.)));
 if(floorType>1.5&&length(h)<6.6&&h.y>0.)a=floorB*(.9+.2*no(p.xz*28.));
 if(abs(p.x)<2.45&&h.y<5.4&&h.y>-1.2)a=paint*(.9+.2*no(p.xz*20.));
 if(split>.5&&p.x>0.)a=(abs(p.x)<2.45&&h.y<5.4&&h.y>-1.2?floorB:alt)*(.9+.2*no(p.xz*20.));
 float w=max(ln(abs(p.x)-2.45)*step(h.y,5.4),ln(h.y-5.4)*step(abs(p.x),2.45));
 w=max(w,max(ln(length(h-vec2(0,5.4))-1.8),ln(length(h)-6.6)*step(0.,h.y)));w=max(w,max(ln(abs(p.x)-7.),ln(h.y+1.2)));
 if(floorType>2.5){w=0.;a=mix(floorA,floorB,no(p.xz*.3))*(.75+.5*no(p.xz*4.))*(.8+.4*no(p.xz*22.));if(floorType>3.2)a=mix(floorA,floorB,no(p.xz*.5))*(.94+.12*no(p.xz*14.));}
 a=mix(a,vec3(.86,.85,.8)*(1.-.22*no(p.xz*45.)*step(.5,floorType)),w);a*=1.-wear*(floorType<.5?.16:.1);if(floorType>2.1&&floorType<2.5)a=mix(a,vec3(.75,.22,.08),ln(length(h)-6.6)*step(0.,h.y));a*=.92+.16*no(p.xz*3.);float bp=floorType<.5?.04:.16;N=normalize(N+vec3(no(p.xz*35.)-.5,0.,no(p.xz*35.+11.)-.5)*bp+vec3(tilt.x,0.,tilt.y));
 float sd=sh(p,ball,.13);if(shadowOn>.5)sd=max(sd,mapShadow(p));else for(int i=0;i<5;i++){float y=.25+float(i)*.36;sd=max(sd,max(sh(p,vec3(pl.x,y,pl.z),.24),sh(p,vec3(pl2.x,y,pl2.z),.24)));}
 float bt=(-6.45-p.z)/(abs(SUN.z)<.01?.01:SUN.z);if(bt>0.){vec3 q=p+SUN*bt;vec2 e=abs(q.xy-vec2(0,3.45))-vec2(.9,.55);sd=max(sd,1.-smoothstep(-.08,.12,max(e.x,e.y)));}
 c=shade(a,N,p,(floorType<.5?.18:.55)+.2*no(p.xz*1.3)+wear*.4,.045)*(1.-.45*sd)*(.65+.35*smoothstep(.05,.7,length(p.xz-vec2(0,-6.9))))*(1.-.55*smoothstep(.5,.1,length(p.xz-ball.xz))/(1.+ball.y*.4))*(1.-.5*smoothstep(.8,.2,length(p.xz-pl.xz)))*(1.-.5*smoothstep(.8,.2,length(p.xz-pl2.xz)));
 vec3 V=normalize(eye-p),R=reflect(-V,vec3(0,1,0));float F=.04+.96*pow(1.-max(V.y,0.),5.),rf=floorType<.5?.32:.62;
 c+=SUNCOL*ggx(N,V,rf)*.04*(1.-sd);
 vec3 rc=textureLod(env,R,floorType<.5?1.:3.).rgb;
 float bt2=(-6.45-p.z)/min(R.z,-.001);vec3 q=p+R*bt2;if(R.z<0.&&abs(q.x)<.9&&abs(q.y-3.45)<.55)rc=vec3(.6,.68,.75);
 for(int i=0;i<2;i++){vec3 o2=i==0?pl:pl2;float t=dot(o2.xz-p.xz,R.xz)/max(dot(R.xz,R.xz),.001);q=p+R*t;if(t>0.&&q.y<1.9)rc=mix(rc,vec3(.05),1.-smoothstep(.2,.34,length(q.xz-o2.xz)));}
 float bs=dot(ball-p,R);if(bs>0.)rc=mix(rc,vec3(.7,.25,.05),1.-smoothstep(.1,.16,length(ball-p-R*bs)));
 float coat=floorType<.5?1.:.3;c=mix(c,rc,clamp(F*coat+.05*coat,0.,.6))+SUNCOL*ggx(vec3(0,1,0),V,.12)*F*coat*(1.-sd);
 vec2 bd=p.xz-ball.xz,d1=p.xz-pl.xz,d2=p.xz-pl2.xz;
 c*=(1.-.6*exp(-dot(bd,bd)*55.)*max(0.,1.-ball.y*1.6))*(1.-.35*exp(-dot(d1,d1)*14.))*(1.-.35*exp(-dot(d2,d2)*14.));}
else if(id<1.5){vec3 V=normalize(eye-p);c=shade(vec3(.9,.24,.03)*(.93+.14*no(p.xz*90.+p.y*40.)),N,p,.22,.22)
  +SUNCOL*vec3(1.,.75,.45)*pow(max(dot(N,normalize(V+SUN)),0.),60.)*.9+vec3(1.,.8,.55)*pow(max(dot(N,normalize(V+vec3(0,1,0))),0.),40.)*.25;}
else if(id<2.5){vec3 q=l*30.,cell=floor(q),f=q-cell;float best=9.;vec3 dir=vec3(0);
  for(int i=0;i<8;i++){vec3 o2=vec3(i&1,(i>>1)&1,(i>>2)&1),g=cell+o2+floor(f-.5)+.0;vec3 r=g+vec3(hs(g.xy+g.z*17.),hs(g.yz+g.x*31.),hs(g.zx+g.y*47.))*.6+.2-q;float d=dot(r,r);if(d<best){best=d;dir=r;}}
  float k=clamp(1.6-length(fwidth(q))*1.2,0.,1.),seam=min(min(abs(l.x),abs(l.y)),abs(abs(l.x)-.62-.2*l.y*l.y)),groove=1.-smoothstep(.028,.062,seam);
  N=normalize(N-dir*.75*k*(1.-groove));float bump=1.-smoothstep(.12,.6,best);
  vec3 leather=vec3(.82,.29,.035)*(.86+.26*no(l.xy*9.+l.z*13.))*(1.+(bump-.45)*.3*k);
  c=shade(mix(leather,vec3(.025,.018,.015),groove),N,p,mix(.48,.75,groove),.05)*(1.-.3*(1.-smoothstep(.062,.1,seam))*(1.-groove))+SUNCOL*ggx(N,normalize(eye-p),.5)*.05*(1.-groove);}
else if(id<3.5){vec2 q=p.xy-vec2(0,3.45);float w=max(ln(abs(q.x)-.86)*step(abs(q.y),.52),ln(abs(q.y)-.52)*step(abs(q.x),.86));
 w=max(w,max(ln(abs(q.x)-.3)*step(abs(q.y+.2),.22),ln(abs(q.y+.2)-.22)*step(abs(q.x),.3)));
 vec3 V=normalize(eye-p),R=reflect(-V,N);float F=.06+.94*pow(1.-abs(dot(V,N)),4.);
 // tempered glass: sky reflection, slanted glints, bright polished edge in a thin steel frame
 float streak=smoothstep(.9,1.,sin((q.x+q.y*.75+R.x*1.6)*4.2))*.16+smoothstep(.93,1.,sin((q.x+q.y*.75)*9.+2.))*.07;
 float edge=max(abs(q.x)-.868,abs(q.y)-.528),frame=step(0.,edge);
 c=shade(vec3(.17,.23,.29),N,p,.03,.2)+textureLod(env,R,0.).rgb*(F*.6+.12)+vec3(1.,.82,.6)*streak;
 c+=vec3(.6,.85,.9)*(1.-smoothstep(0.,.03,abs(edge+.012)))*.3;
 c=mix(c,shade(vec3(.42,.44,.47),N,p,.2,.5),frame);c=mix(c,shade(vec3(.93),N,p,.25,.1),w);}
else if(id<4.5)c=haze(facade(N),p);
else if(id<5.5)c=shade(vec3(.12,.11,.14),N,p,.3,.1);
else if(id<6.5)c=haze(shade(col,N,p,.7,.02),p);
else if(id<7.5)c=haze(col*(.85+.3*step(.5,fract(p.y*9.))),p);
else c=haze(shade(col*(.6+.7*no(p.xy*7.+p.z*5.)),N,p,.95,.01),p);
o=vec4(c,0);}`);
// Crepuscular rays, depth of field for the menu camera, then exposure and contrast
const post=prog(quad,`in vec2 v;out vec4 o;uniform sampler2D t,dt;uniform vec2 sp,px;uniform float k,focus,blur,nr,fr,expo;
float depthAt(vec2 u){float z=texture(dt,u).r*2.-1.;return 2.*nr*fr/(fr+nr-z*(fr-nr));}
float coc(float d){return clamp((abs(d-focus)-.7)/(d+1.),0.,1.)*blur;}
void main(){vec2 u=v*.5+.5,d=(sp-u)/32.;vec3 r=vec3(0);float w=1.;vec2 q=u+d*hs(u*913.);
if(k>0.)for(int i=0;i<32;i++){q+=d;vec4 s=texture(t,q);r+=s.rgb*s.a*smoothstep(.45,0.,length((q-sp)*vec2(1,.8)))*w;w*=.95;}
vec3 base=texture(t,u).rgb;
if(blur>0.){float cd=depthAt(u),c=coc(cd),tot=1.;
 for(int i=1;i<32;i++){float a=float(i)*2.39996,rad=sqrt(float(i)/32.)*blur;vec2 q2=u+vec2(cos(a),sin(a))*rad*px;
  float sd=depthAt(q2),sc=coc(sd);if(sd>cd)sc=min(sc,c);float wt=smoothstep(rad-1.,rad+1.,sc);
  vec3 s=texture(t,q2).rgb;base+=mix(base/tot,s,wt)*1.;tot+=1.;}
 base/=tot;}
vec3 col=(base+r*SUNCOL*.028*k)*expo;
o=vec4(col,1);}`);
// bloom: keep only the hot spots at quarter size, blur, add back
const glow=prog(quad,`in vec2 v;out vec4 o;uniform sampler2D t;uniform vec2 d;uniform float cut;
void main(){vec2 u=v*.5+.5;vec3 c=vec3(0);
 if(cut>.5){for(int i=0;i<4;i++){vec3 s=texture(t,u+d*(vec2(i&1,i>>1)*2.-1.)).rgb;c+=s*smoothstep(.72,1.,dot(s,vec3(.3,.55,.15)))*.25;}}
 else{c=texture(t,u).rgb*.227;for(int i=1;i<3;i++){float o_=i==1?1.385:3.231,w=i==1?.316:.07;c+=(texture(t,u+d*o_).rgb+texture(t,u-d*o_).rgb)*w;}}
 o=vec4(c,1);}`);
// anti-aliasing (FXAA) on edges, contrast-adaptive sharpening elsewhere, filmic golden-hour grade, vignette
const finish=prog(quad,`in vec2 v;out vec4 o;uniform sampler2D t,bl;uniform vec2 px;
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 u=v*.5+.5;vec3 m=texture(t,u).rgb,
 n=texture(t,u+vec2(0,px.y)).rgb,s=texture(t,u-vec2(0,px.y)).rgb,e=texture(t,u+vec2(px.x,0)).rgb,w=texture(t,u-vec2(px.x,0)).rgb;
 float nw=lum(texture(t,u+vec2(-px.x,px.y)).rgb),ne=lum(texture(t,u+px).rgb),sw=lum(texture(t,u-px).rgb),se=lum(texture(t,u+vec2(px.x,-px.y)).rgb),lm=lum(m);
 float lo=min(lm,min(min(nw,ne),min(sw,se))),hi=max(lm,max(max(nw,ne),max(sw,se)));vec3 c;
 if(hi-lo>max(.09,hi*.16)){vec2 dir=vec2((sw+se)-(nw+ne),(nw+sw)-(ne+se));
  float red=max((nw+ne+sw+se)*.03125,.0078);dir=clamp(dir/(min(abs(dir.x),abs(dir.y))+red),-6.,6.)*px;
  vec3 a=.5*(texture(t,u-dir/6.).rgb+texture(t,u+dir/6.).rgb),b=a*.5+.25*(texture(t,u-dir*.5).rgb+texture(t,u+dir*.5).rgb);
  c=lum(b)<lo||lum(b)>hi?a:b;}
 else{vec3 mn=min(m,min(min(n,s),min(e,w))),mx=max(m,max(max(n,s),max(e,w)));
  vec3 amp=sqrt(clamp(min(mn,1.-mx)/max(mx,vec3(.001)),0.,1.))*-.16;c=clamp((m+(n+s+e+w)*amp)/(1.+4.*amp),0.,1.);}
 c+=texture(bl,u).rgb*.55;
 vec3 f=pow(aces(pow(c,vec3(2.2))*1.35),vec3(1./2.2));c=mix(c,f,.55);
 float l=lum(c);c*=mix(vec3(.96,.98,1.05),vec3(1.05,1.,.93),smoothstep(.15,.75,l));c=mix(vec3(lum(c)),c,1.08);
 c*=1.-.2*dot(v,v)*.5;o=vec4(c+(hs(gl_FragCoord.xy)-.5)/255.,1);}`);
const mid=gl.createTexture(),bloomA=gl.createTexture(),bloomB=gl.createTexture(),midFb=gl.createFramebuffer(),fbA=gl.createFramebuffer(),fbB=gl.createFramebuffer();let bw=1,bh=1;
function target(unit,t,f,w,h){gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 for(const k of['MIN_FILTER','MAG_FILTER'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.LINEAR);for(const k of['WRAP_S','WRAP_T'])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl.CLAMP_TO_EDGE);
 gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)}
// real sun shadows: characters drawn last frame are re-drawn from the sun into a 2048 depth map
const shadowTex=gl.createTexture(),shadowFb=gl.createFramebuffer(),casters=new Map(),LVP=new Float32Array(16);let sceneCam=null;
gl.activeTexture(gl.TEXTURE9);gl.bindTexture(gl.TEXTURE_2D,shadowTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,2048,2048,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
for(const[k,x]of[['MIN_FILTER','LINEAR'],['MAG_FILTER','LINEAR'],['WRAP_S','CLAMP_TO_EDGE'],['WRAP_T','CLAMP_TO_EDGE'],['COMPARE_MODE','COMPARE_REF_TO_TEXTURE']])gl.texParameteri(gl.TEXTURE_2D,gl['TEXTURE_'+k],gl[x]);
gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,shadowTex,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.activeTexture(gl.TEXTURE0);
obj.use({});gl.uniform1i(obj.loc('smap'),9);
function castShadow(cam,key,draw){if(cam!==sceneCam)return;if(casters.size>24)casters.clear();casters.set(key,{draw,at:performance.now()})}
function shadowPass(centre){const now=performance.now(),list=[...casters.values()].filter(c=>now-c.at<250);casters.clear();if(!list.length)return false;
 const L=norm(sun),R=norm(cross([0,1,0],Math.abs(L[1])>.99?[.1,1,0]:L)),U=cross(L,R),S=9,D=30,C=[centre[0],0,centre[2]];
 for(let i=0;i<3;i++)LVP.set([R[i]/S,U[i]/S,-L[i]/D,0],i*4);LVP.set([-dot(R,C)/S,-dot(U,C)/S,dot(L,C)/D,1],12);
 gl.bindFramebuffer(gl.FRAMEBUFFER,shadowFb);gl.viewport(0,0,2048,2048);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 const light={VP:LVP,eye:add(C,L,40),F:mul(L,-1),R,U};for(const c of list)c.draw(light);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0);return true}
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
gl.activeTexture(gl.TEXTURE0);const env=tex(gl.TEXTURE_CUBE_MAP,gl.LINEAR),fb=gl.createFramebuffer();
for(let f=0;f<6;f++)gl.texImage2D(gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,0,gl.RGBA,128,128,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
function mesh(v,ix){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(v),gl.STATIC_DRAW);
for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),gl.STATIC_DRAW);return[a,ix.length]}
function grid(a,b,f){const v=[],ix=[];for(let j=0;j<=b;j++)for(let i=0;i<=a;i++)v.push(...f(i/a,j/b));for(let j=0;j<b;j++)for(let i=0;i<a;i++){const k=j*(a+1)+i;ix.push(k,k+a+1,k+1,k+1,k+a+1,k+a+2)}return mesh(v,ix)}
const cv=[],ci=[];for(let a=0;a<3;a++)for(const s of[-1,1]){const b=cv.length/6;for(const[u,w]of[[-1,-1],[1,-1],[1,1],[-1,1]]){const p=[0,0,0],n=[0,0,0];p[a]=s/2;p[(a+1)%3]=u/2;p[(a+2)%3]=w/2;n[a]=s;cv.push(...p,...n)}ci.push(b,b+1,b+2,b,b+2,b+3)}
const cube=mesh(cv,ci),sphere=grid(32,20,(u,v)=>{const a=u*2*PI,b=v*PI,p=[sin(b)*cos(a),cos(b),sin(b)*sin(a)];return[...p,...p]});
const RR=.27,BR=.13,rim=grid(40,8,(u,v)=>{const a=u*2*PI,b=v*2*PI,n=[cos(a)*cos(b),sin(b),sin(a)*cos(b)];return[cos(a)*RR+n[0]*.022,n[1]*.022,sin(a)*RR+n[2]*.022,...n]});
const flat=grid(64,64,()=>[0,0,0,0,0,0]);
const cyl=grid(14,1,(u,v)=>{const a=u*2*PI;return[cos(a)*.5,v-.5,sin(a)*.5,cos(a),0,sin(a)]});
const cone=grid(14,1,(u,v)=>{const a=u*2*PI,r=.5*(1-v);return[cos(a)*r,v-.5,sin(a)*r,cos(a),.5,sin(a)]});
const scene=tex(gl.TEXTURE_2D,gl.LINEAR),depthTex=(gl.activeTexture(gl.TEXTURE3),tex(gl.TEXTURE_2D,gl.NEAREST)),out=gl.createFramebuffer();
gl.activeTexture(gl.TEXTURE0);
let cw=0,ch=0;
function resizeTargets(w,h){cw=canvas.width=w;ch=canvas.height=h;
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,scene);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
 gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,depthTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,w,h,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
 bw=Math.max(1,w>>2);bh=Math.max(1,h>>2);target(8,mid,midFb,w,h);target(10,bloomA,fbA,bw,bh);target(11,bloomB,fbB,bw,bh);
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
// ---------- Scenery: each court is a list of draw items built once, with a fixed random seed
let props=[];
function buildScenery(kind){
 const L=[];let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=a=>a[R()*a.length|0];
 const item=(m,p,S,id,col=[1,1,1],style=0,M)=>L.push({m,p,S,id,col,style,M});
 const building=(x,z,nx,nz,floors,style,col)=>{const w=nx*1.5,d=nz*1.5,h=floors*1.6,top=h-.15;
  item(cube,[x,h/2-.15,z],[w,h,d],4,col,style);
  item(cube,[x,top+.12,z],[w+.25,.24,d+.25],6,mul(col,.75));item(cube,[x,1.45,z],[w+.3,.14,d+.3],6,[.55,.52,.48]);
  for(let i=0;i<2;i++)item(cube,[x+(R()-.5)*w*.6,top+.55,z+(R()-.5)*d*.6],[1+R(),.65,1],6,[.42,.43,.45]);
  if(style==0&&R()<.6){const tx=x+(R()-.5)*w*.4;for(const s of[-.4,.4])item(cube,[tx+s,top+.7,z],[.1,1,.1],5);item(cyl,[tx,top+1.9,z],[1.4,1.5,1.4],6,[.36,.23,.14]);item(cone,[tx,top+2.95,z],[1.55,.6,1.55],6,[.22,.15,.11])}
  if(style==2&&R()<.5){item(cube,[x,top+1.6,z],[.08,3,.08],5);item(sphere,[x,top+3.1,z],[.1,.1,.1],7,[1,.15,.1])}};
 const row=(z,from,to,fl,styles,cols,depth=4)=>{for(let x=from;x<to;){const nx=3+(R()*3|0),w=nx*1.5;building(x+w/2,z+(R()-.5)*2,nx,depth,fl[0]+(R()*(fl[1]-fl[0]+1)|0),pick(styles),pick(cols));x+=w+.5+R()}};
 const sides=(x,fl,styles,cols)=>{for(const s of[-1,1])for(let z=-17;z<12;z+=8.4)building(s*(x+R()*2),z+R(),3,4,fl[0]+(R()*(fl[1]-fl[0]+1)|0),pick(styles),pick(cols))};
 const palm=(x,z)=>{const h=4.5+R()*2.5,lean=(R()-.5)*1.2;for(let i=0;i<7;i++){const u=i/7;item(cyl,[x+lean*u*u,h*(u+.07),z],[.34-.13*u,h/7+.05,.34-.13*u],6,i%2?[.4,.29,.18]:[.34,.24,.15])}
  for(let i=0;i<8;i++){const a=i/8*2*PI+R(),M=mmul(axisAngle([0,1,0],a),axisAngle([0,0,1],-.35-R()*.2)),o=rot(M,[1.15,0,0]);item(sphere,add([x+lean,h+.15,z],o),[1.3,.07,.3],9,[.14,.4,.13],0,M.flat())}};
 const pine=(x,z,s)=>{item(cyl,[x,s*.5,z],[s*.22,s,s*.22],6,[.3,.2,.13]);for(let i=0;i<4;i++)item(cone,[x,s*(1.15+i*.62),z],[s*(1.9-i*.36),s*1.15,s*(1.9-i*.36)],9,[.09,.24,.13])};
 const tree=(x,z)=>{item(cyl,[x,1,z],[.28,2.2,.28],6,[.28,.19,.12]);for(let i=0;i<5;i++)item(sphere,[x+(R()-.5)*1.4,2.6+R()*1,z+(R()-.5)*1.4],[.9,.8,.9],9,[.17,.32,.1])};
 // chain-link posts, benches and light poles shared by every court
 for(let x=-8;x<=8;x+=2){item(cyl,[x,1,-9.2],[.07,2.3,.07],5)}for(const y of[.9,2.1])item(cube,[0,y,-9.2],[16,.05,.05],5);
 for(const s of[-1,1]){item(cube,[s*8.3,.42,1],[.5,.08,2.6],6,[.45,.28,.14]);for(const z of[0,2])item(cube,[s*8.3,.2,z],[.4,.4,.08],5);
  for(const z of[-6,6]){item(cyl,[s*9,3.5,z],[.16,7,.16],5);item(cube,[s*8.75,7,z],[.7,.22,.4],night?7:6,night?[1,.97,.88]:[.5,.5,.52])}}
 const brick=[[.52,.23,.16],[.42,.2,.15],[.6,.37,.24],[.36,.27,.23]],conc=[[.62,.6,.56],[.5,.49,.48],[.7,.63,.52]],glass=[[.25,.32,.4],[.18,.24,.3],[.32,.34,.36]];
 if(kind=='downtown'){row(-25,-33,33,[3,7],[0,0,1],[...brick,...conc]);row(-42,-44,44,[8,15],[2,2,1],[...glass,...conc]);sides(17,[2,5],[0,0,1],[...brick,...conc]);for(const x of[-13,-10.5,10.5,13])tree(x,-13)}
 if(kind=='neon'){row(-24,-33,33,[5,10],[2,1,0],[...glass,...brick]);row(-40,-46,46,[10,19],[2],glass);sides(17,[3,7],[0,1,2],[...brick,...glass]);
  for(let i=0;i<12;i++){const x=-26+i*4.7+R(),y=2.6+R()*4,c=pick([[1,.15,.6],[.1,.9,1],[1,.7,.1],[.5,.3,1]]);item(cube,[x,y,-20.7],[.3+R()*1.6,.25+R()*1.8,.12],7,c)}}
 if(kind=='beach'){const pastel=[[.93,.62,.55],[.55,.79,.76],[.95,.83,.55],[.9,.88,.83]];for(const s of[-1,1])for(let z=-12;z<14;z+=9.5)building(s*19,z,4,4,2+(R()*2|0),3,pick(pastel));
  for(const x of[-15,-11,-9.8,10,12.5,17])palm(x,-11-R()*8);for(const s of[-1,1])for(const z of[-2,7])palm(s*(15.5+R()),z);
  for(const x of[-1,1]){item(cube,[x+13,1,-19],[.14,2,.14],6,[.8,.75,.65])}item(cube,[13,2.3,-19],[2.8,.9,2.2],6,[.85,.2,.15]);item(cube,[13,2.9,-19],[3.2,.18,2.6],6,[.95,.92,.85])}
 if(kind=='mountain'){for(let i=0;i<46;i++){const x=(R()-.5)*76,z=-12-R()*30;if(abs(x)<9&&z>-15)continue;pine(x,z,.8+R()*1.1)}for(const s of[-1,1])for(let z=-8;z<13;z+=4.5)pine(s*(12+R()*7),z+R()*2,.9+R()*.8);
  for(const x of[-17,17]){building(x,-20,4,3,2,0,[.42,.27,.15]);item(cone,[x,4.3,-20],[8.6,2.4,6.6],6,[.24,.12,.09])}}
 props=L}
// ---------- City map, converted from city.glb into city.pak
const cityProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec4 nn;layout(location=2)in vec2 uv;uniform mat4 VP;uniform vec4 place;out vec3 p,n;out vec2 t;
vec3 turn(vec3 v){return vec3(place.x*v.x+place.y*v.z,v.y,-place.y*v.x+place.x*v.z);}
void main(){p=turn(a/400.)+vec3(place.z,0.,place.w);n=turn(nn.xyz);t=uv;gl_Position=VP*vec4(p,1);}`,
lit+`in vec3 p,n;in vec2 t;out vec4 o;uniform sampler2D map;uniform vec4 tint;uniform float cut,glow,back;
void main(){if(abs(p.x)<7.7&&p.z>-7.6&&p.z<8.2&&p.y>.03||abs(p.x)<7.45&&abs(p.z)<7.9&&p.y>-.3||back>.5&&p.y>.03)discard;vec4 s=texture(map,t)*tint;if(cut>.5&&s.a<.5)discard;vec3 N=normalize(n);if(cut>.5&&!gl_FrontFacing)N=-N;
 vec3 c=s.rgb*(.9+.1*max(dot(N,SUN),0.))+s.rgb*glow*.3;if(NIGHT>.5)c=s.rgb*(vec3(.22,.27,.44)+vec3(1.,.82,.55)*.9*exp(-dot(p.xz,p.xz)/160.))+s.rgb*glow*2.;o=vec4(c,0);}`);
let city=[];
async function loadCity(){
 const buf=await new Blob(await Promise.all([1,2,3].map(async i=>{const r=await fetch(`city${i}.pak`);if(!r.ok)throw Error('missing city'+i+'.pak');return r.blob()}))).arrayBuffer(),hl=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,hl))),base=4+hl;
 const make=(source)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,source);gl.generateMipmap(gl.TEXTURE_2D);const an=gl.getExtension('EXT_texture_filter_anisotropic');if(an)gl.texParameterf(gl.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.activeTexture(gl.TEXTURE0);return x};
 const images=await Promise.all(h.tex.map(([o,n,type])=>createImageBitmap(new Blob([new Uint8Array(buf,base+o,n)],{type}),{premultiplyAlpha:'none'})));
 const tex=images.map(make),white=make(new ImageData(new Uint8ClampedArray([255,255,255,255]),1,1));
 city=h.meshes.map(m=>{const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Uint8Array(buf,base+m.v,m.vn*16),gl.STATIC_DRAW);
  [[3,gl.SHORT,false,0],[4,gl.BYTE,true,8],[2,gl.HALF_FLOAT,false,12]].forEach(([n,type,norm_,off],i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,type,norm_,16,off)});
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(buf,base+m.i,m.in),gl.STATIC_DRAW);gl.bindVertexArray(null);
  return{...m,vao,map:m.t<0?white:tex[m.t]}})}
loadCity().catch(e=>console.error('City map failed to load',e));
function drawCity(VP){if(!city.length)return;cityProg.use({VP,eye:cityEye,back:theme.nyc?1:0});gl.uniform4fv(cityProg.loc('place'),theme.map||[1,0,0,0]);gl.uniform1i(cityProg.loc('map'),4);gl.activeTexture(gl.TEXTURE4);
 for(const m of city){cityProg.use({cut:m.cut?1:0,glow:m.e*.6});gl.uniform4fv(cityProg.loc('tint'),m.c);gl.bindTexture(gl.TEXTURE_2D,m.map);gl.bindVertexArray(m.vao);gl.drawElements(gl.TRIANGLES,m.in,gl.UNSIGNED_INT,0)}
 gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)}
let cityEye=[0,0,0];
const squareProg=prog(`uniform mat4 VP;out vec2 q;
void main(){int k=gl_VertexID%6,f=gl_VertexID/6;vec2 c=vec2(k==1||k==2||k==4?1.:0.,k==2||k==4||k==5?1.:0.);
 vec2 A=f==0?vec2(-20,-17):f==1?vec2(-27,6):vec2(20,-17),B=f==0?vec2(20,-17):f==1?vec2(-20,-17):vec2(27,6);
 vec2 g=mix(A,B,c.x);q=vec2(f==0?c.x:f==1?c.x*.55:.45+c.x*.55,c.y);gl_Position=VP*vec4(g.x,c.y*24.,g.y,1);}`,
`in vec2 q;out vec4 o;uniform sampler2D map;void main(){o=vec4(texture(map,vec2(q.x,1.-q.y)).rgb,0);}`),squareVao=gl.createVertexArray();
let squareTex=null;
function paintSquare(){const c=document.createElement('canvas');c.width=2048;c.height=1024;const x=c.getContext('2d');let n=7;const r=()=>(n=n*16807%2147483647)/2147483647;
 const box=(a,b,w,h,f)=>{x.fillStyle=f;x.fillRect(a,b,w,h)};box(0,0,2048,1024,'#070b1c');
 for(let a=0;a<2048;){const w=110+r()*130,top=r()*330;box(a,top,w-6,1024,['#17151f','#211b1c','#131a29'][r()*3|0]);
  for(let j=top+14;j<900;j+=24)for(let i=a+10;i<a+w-20;i+=19)if(r()<.45)box(i,j,9,13,r()<.7?'#ffc870':'#9fd4ff');a+=w}
 const ads=['FIZZ POP','HOOP DREAMS','SKY BANK','NIGHT SHOW','KICKS','BURGER BAY','PALACE','GOLDEN HOUR','RIM CITY','LIME SODA','THE MUSICAL','DOWNTOWN'];
 const cols=['#1463e8','#e3162e','#ffb300','#f4f7ff','#c2188f','#0aa58a','#ff6a00'];
 for(let col=0;col<9;col++){let y=130+r()*110;const a=col*228+8;
  while(y<800){const w=150+r()*66,h=70+r()*170,m=r()*7|0,g=x.createLinearGradient(a,y,a+w,y+h);g.addColorStop(0,cols[m]);g.addColorStop(1,cols[(m+1+(r()*5|0))%7]);
   x.shadowColor=cols[m];x.shadowBlur=34;box(a,y,w,h,g);x.shadowBlur=0;
   x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=9;for(let k=0;k<3;k++){x.beginPath();x.arc(a+w*r(),y+h*r(),12+r()*h*.3,0,4+r()*2);x.stroke()}
   x.font=`900 ${Math.min(46,h*.34)}px Impact,sans-serif`;x.textAlign='center';x.lineWidth=7;x.strokeStyle='#111';const t=ads[r()*ads.length|0];
   x.strokeText(t,a+w/2,y+h*.62,w-14);x.fillStyle='#fff';x.fillText(t,a+w/2,y+h*.62,w-14);
   for(let i=0;i<w;i+=13){box(a+i,y-6,5,5,'#ffe9a0');box(a+i,y+h+2,5,5,'#ffe9a0')}y+=h+18}}
 for(let i=0;i<2048;i+=96){box(i+5,830,86,110,cols[r()*7|0]);box(i+14,860,68,80,'#ffe2a8')}
 box(0,940,2048,84,'#15141a');for(let i=0;i<2048;i+=70)box(i,985,38,39,'#d8d8d8');
 for(let i=0;i<26;i++){x.strokeStyle=r()<.7?'rgba(255,170,30,.75)':'rgba(255,50,40,.7)';x.lineWidth=2+r()*4;const y=890+r()*85;x.beginPath();x.moveTo(r()*900,y);x.quadraticCurveTo(1100,y-30,1300+r()*748,y+20);x.stroke()}
 squareTex=gl.createTexture();gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,squareTex);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);gl.activeTexture(gl.TEXTURE0)}
function drawSquare(VP){if(!squareTex)paintSquare();squareProg.use({VP});gl.uniform1i(squareProg.loc('map'),4);gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,squareTex);
 gl.bindVertexArray(squareVao);gl.drawArrays(gl.TRIANGLES,0,18);gl.bindVertexArray(null);gl.activeTexture(gl.TEXTURE0)}
// ---------- 3D landscapes: eroded heightfield, radial level-of-detail mesh, scattering sky
const landProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec3 nn;uniform mat4 VP;out vec3 p,n;void main(){p=a;n=nn;gl_Position=VP*vec4(a,1);}`,
lit+`in vec3 p,n;out vec4 o;uniform float kind,sky;
vec3 air(vec3 d){float up=max(d.y,0.),mu=dot(d,SUN),path=1./(up+.12);vec3 beta=vec3(.058,.135,.331);
 vec3 c=(1.-exp(-beta*path*.9))*(.75+.56*mu*mu)*exp(-beta*path*.12)*1.25;c+=SUNCOL*(pow(max(mu,0.),600.)*4.+pow(max(mu,0.),12.)*.18);
 float cl=no(d.xz/(up+.2)*2.5)*.6+no(d.xz/(up+.2)*7.)*.3+no(d.xz/(up+.2)*19.)*.1;return mix(c,vec3(.95),smoothstep(.55,.85,cl)*smoothstep(.02,.25,up)*.75);}
void main(){vec3 d=normalize(p-eye);if(sky>.5){o=vec4(air(d),0);return;}
 vec3 N=normalize(n+vec3(no(p.xz*1.3)-.5,0.,no(p.xz*1.3+7.)-.5)*.5),c;float steep=1.-n.y,g=no(p.xz*.35)*.6+no(p.xz*3.)*.4,water=step(p.y,-2.4)*step(1.5,kind);
 vec3 grass=mix(vec3(.11,.24,.06),vec3(.27,.38,.1),g),rock=mix(vec3(.24,.22,.21),vec3(.46,.42,.38),no(vec2(p.y*.4,p.x*.08+p.z*.05))),snow=vec3(.9,.93,.98);
 if(kind<1.5){c=mix(grass,rock,smoothstep(.16,.36,steep+g*.1));c=mix(c,snow,smoothstep(55.,85.,p.y+g*30.)*(1.-smoothstep(.45,.7,steep)));}
 else if(kind<2.5){c=mix(vec3(.07,.2,.07),vec3(.2,.34,.1),g);c=mix(c,rock*1.15,smoothstep(.45,.7,steep+g*.2));}
 else{c=mix(vec3(.05,.045,.045),vec3(.22,.33,.07),smoothstep(.35,.7,g));c=mix(c,rock*.6,smoothstep(.2,.45,steep));c=mix(c,snow,smoothstep(70.,95.,p.y+g*25.));}
 vec3 col=c*(air(vec3(N.x,abs(N.y),N.z))*.45+.18+SUNCOL*max(dot(N,SUN),0.)*.95);
 if(water>.5){vec3 wn=normalize(vec3((no(p.xz*.5)-.5)*.12,1.,(no(p.xz*.5+9.)-.5)*.12)),r=reflect(d,wn);col=mix(vec3(.02,.16,.17),air(r),.15+.8*pow(1.-max(dot(-d,wn),0.),4.));}
 float fog=1.-exp(-length(p-eye)*.0014);o=vec4(mix(col,air(normalize(vec3(d.x,.03,d.z))),fog),0);}`),lands={};
function buildLand(k){const kind={alps:1,halong:2,iceland:3}[k],N=257,S=1800,cell=S/(N-1),h=new Float32Array(N*N);let seed=kind*977+3;const r=()=>(seed=seed*16807%2147483647)/2147483647;
 const P=Array.from({length:4096},r),vn=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,v=(a,b)=>P[((a&63)*64+(b&63))],u=f*f*(3-2*f),w=g*g*(3-2*g);return mix(mix(v(i,j),v(i+1,j),u),mix(v(i,j+1),v(i+1,j+1),u),w)};
 const fbm=(x,z)=>{let s=0,a=.5;for(let o=0;o<5;o++){s+=a*vn(x,z);x*=2.1;z*=2.1;a*=.5}return s};
 const karst=Array.from({length:90},()=>{const a=r()*6.283,d=60+r()*520;return[Math.cos(a)*d,Math.sin(a)*d,9+r()*30,22+r()*75]});
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){const x=i*cell-S/2,z=j*cell-S/2,d=Math.hypot(x,z),m=fbm(x/170+9,z/170+9),far=clamp((d-70)/330,0,1);let y;
  if(kind==1)y=far*(Math.pow(1-Math.abs(2*m-1),2)*230-25)+fbm(x/40,z/40)*6*far;
  else if(kind==2){y=-4;for(const[a,b,R,H]of karst){const q=Math.hypot(x-a,z-b)/R;if(q<1.5)y=max(y,H*Math.exp(-Math.pow(q,4))*(.75+fbm(x/19,z/19)*.5)-4)}}
  else y=far*(Math.pow(m,2.4)*270-22)+fbm(x/55,z/55)*9*far;
  h[j*N+i]=y}
 // hydraulic erosion: droplets carry soil downhill
 for(let n=0;n<(kind==2?6000:45000);n++){let x=1+r()*(N-3),z=1+r()*(N-3),load=0,speed=1;
  for(let s=0;s<28;s++){const i=x|0,j=z|0,o=j*N+i,gx=h[o+1]-h[o],gz=h[o+N]-h[o],L=Math.hypot(gx,gz);if(L<.001)break;const nx=x-gx/L,nz=z-gz/L;if(nx<1||nz<1||nx>N-2||nz>N-2)break;
   const drop=h[o]-h[(nz|0)*N+(nx|0)],cap=max(drop,0)*speed*.45;if(load>cap||drop<0){const put=drop<0?Math.min(load,-drop):(load-cap)*.3;h[o]+=put;load-=put}else{const take=Math.min((cap-load)*.3,drop*.5);h[o]-=take;load+=take}
   speed=Math.sqrt(max(.1,speed*speed+drop*.1));x=nx;z=nz}}
 const at=(x,z)=>{const u=clamp((x+S/2)/cell,0,N-1.001),v=clamp((z+S/2)/cell,0,N-1.001),i=u|0,j=v|0,o=j*N+i,y=mix(mix(h[o],h[o+1],u-i),mix(h[o+N],h[o+N+1],u-i),v-j),d=Math.hypot(x,z),t=clamp((d-15)/(kind==2?14:40),0,1);return max(kind>1?-2.5:-30,mix(-.05,y,t*t*(3-2*t)))};
 const RI=170,SE=288,data=[],ix=[],vert=(x,y,z,nx,ny,nz)=>data.push(x,y,z,nx,ny,nz);
 for(let i=0;i<=RI;i++){const R=i<12?i*1.4:16.8*Math.pow(880/16.8,(i-12)/(RI-12));for(let s=0;s<SE;s++){const a=s/SE*6.28318,x=Math.cos(a)*R,z=Math.sin(a)*R,e=max(.8,R*.015),n=norm([at(x-e,z)-at(x+e,z),2*e,at(x,z-e)-at(x,z+e)]);vert(x,at(x,z),z,n[0],n[1],n[2])}}
 const quad=(a,b,c,d)=>ix.push(a,c,b,b,c,d);for(let i=0;i<RI;i++)for(let s=0;s<SE;s++){const t=(s+1)%SE;quad(i*SE+s,i*SE+t,(i+1)*SE+s,(i+1)*SE+t)}
 const land=ix.length,base=data.length/6,RS=16,AS=48;
 for(let i=0;i<=RS;i++){const e=-.15+i/RS*1.72;for(let s=0;s<=AS;s++){const a=s/AS*6.28318;vert(Math.cos(a)*Math.cos(e)*950,Math.sin(e)*950,Math.sin(a)*Math.cos(e)*950,0,1,0)}}
 for(let i=0;i<RS;i++)for(let s=0;s<AS;s++){const q=base+i*(AS+1)+s;quad(q,q+1,q+AS+1,q+AS+2)}
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);
 for(const i of[0,1]){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(ix),gl.STATIC_DRAW);gl.bindVertexArray(null);return{vao,kind,land,total:ix.length}}
function drawPano(VP,k){const L=lands[k]||(lands[k]=buildLand(k));landProg.use({VP,eye:cityEye,kind:L.kind,sky:0});gl.bindVertexArray(L.vao);gl.drawElements(gl.TRIANGLES,L.land,gl.UNSIGNED_INT,0);
 landProg.use({sky:1});gl.drawElements(gl.TRIANGLES,L.total-L.land,gl.UNSIGNED_INT,L.land*4);gl.bindVertexArray(null)}
function setCourt(id){
 theme=DATA.courts[id]||DATA.courts.city;sun.splice(0,3,...norm(theme.sun));sunColor.splice(0,3,...theme.sunColor);night=theme.night;
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_CUBE_MAP,env);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.bindVertexArray(null);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,128,128);
 gl.bindTexture(gl.TEXTURE_CUBE_MAP,null);
 for(let f=0;f<6;f++){gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_CUBE_MAP_POSITIVE_X+f,env,0);bake.use({face:f});gl.drawArrays(gl.TRIANGLES,0,3)}
 gl.bindTexture(gl.TEXTURE_CUBE_MAP,env);gl.generateMipmap(gl.TEXTURE_CUBE_MAP);gl.texParameteri(gl.TEXTURE_CUBE_MAP,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
 props=[]}
function drawWorld(cam,shadow){
 const{eye,F,R,U,VP,tn,as,shift}=cam;
 const mapped=shadowPass(shadow.a);sceneCam=cam;
 gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,cw,ch);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clear(gl.DEPTH_BUFFER_BIT);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,null);
 gl.bindVertexArray(null);
 sky.use({beach:theme.beach?1:0,F:add(add(F,R,-shift[0]*tn*as),U,-shift[1]*tn),R:mul(R,tn*as),U:mul(U,tn)});gl.drawArrays(gl.TRIANGLES,0,3);
 const t=theme;cityEye=eye;if(t.pano)drawPano(VP,t.pano);else if(!t.beach)drawCity(VP);if(t.nyc)drawSquare(VP);
 obj.use({VP,eye,ball:shadow.ball,pl:shadow.a,pl2:shadow.b,floorA:t.floorA,floorB:t.floorB,paint:t.paint,floorType:t.floorType});
 gl.uniformMatrix4fv(obj.loc('LVP'),false,LVP);gl.uniform1f(obj.loc('shadowOn'),mapped?1:0);
 drawObj(cube,[0,-.1,0],[15,.2,16],0);gl.uniform1f(obj.loc('shadowOn'),0);
 drawObj(cube,[0,1.6,-6.9],[.18,3.2,.18],5);drawObj(cube,[0,3.2,-6.68],[.14,.14,.45],5);
 drawObj(cube,[0,3.45,-6.45],[1.8,1.1,.1],3);
 for(const q of props){obj.use({style:q.style});drawObj(q.m,q.p,q.S,q.id,q.M||identity3,q.col)}}
function present(cam,dof){
 const F=cam.F,sv=dot(sun,F),sp=[.5+.5*(dot(sun,cam.R)/sv/cam.tn/cam.as+cam.shift[0]),.5+.5*(dot(sun,cam.U)/sv/cam.tn+cam.shift[1])];
 gl.bindFramebuffer(gl.FRAMEBUFFER,midFb);gl.viewport(0,0,cw,ch);gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.bindVertexArray(null);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,scene);gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,depthTex);
 post.use({sp,k:sm(0,.5,sv)*theme.rays,expo:theme.exposure,px:[1/cw,1/ch],focus:dof?.focus||1,blur:dof?dof.blur*ch/900:0,nr:cam.nr,fr:cam.fr});
 gl.uniform1i(post.loc('t'),2);gl.uniform1i(post.loc('dt'),3);gl.drawArrays(gl.TRIANGLES,0,3);
 const pass=(f,unit,d,cut)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);glow.use({d,cut});gl.uniform1i(glow.loc('t'),unit);gl.drawArrays(gl.TRIANGLES,0,3)};
 gl.viewport(0,0,bw,bh);pass(fbA,8,[1/cw,1/ch],1);pass(fbB,10,[1/bw,0],0);pass(fbA,11,[0,1/bh],0);
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cw,ch);finish.use({px:[1/cw,1/ch]});gl.uniform1i(finish.loc('t'),8);gl.uniform1i(finish.loc('bl'),10);gl.drawArrays(gl.TRIANGLES,0,3);
 gl.activeTexture(gl.TEXTURE0)}

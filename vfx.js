'use strict';
// Particles, green-release effects, synthesized audio and the curved shot meter.
const fxProg=prog(`layout(location=0)in vec3 a;layout(location=1)in vec4 c;uniform mat4 VP;uniform float size;out vec4 v;void main(){v=c;gl_Position=VP*vec4(a,1);gl_PointSize=clamp(size/gl_Position.w,1.,48.);}`,
`in vec4 v;out vec4 o;uniform float dotted;void main(){float a=v.a;if(dotted>.5){a*=smoothstep(.5,.1,length(gl_PointCoord-.5));}o=vec4(v.rgb,a);}`);
const fxVao=gl.createVertexArray(),fxBuf=gl.createBuffer();
gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.bindVertexArray(null);
function drawStrips(cam,data,mode,additive,size=0){if(!data.length)return;
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,additive?gl.ONE:gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);
 fxProg.use({VP:cam.VP,size,dotted:mode==gl.POINTS?1:0});gl.bindVertexArray(fxVao);gl.bindBuffer(gl.ARRAY_BUFFER,fxBuf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.DYNAMIC_DRAW);
 gl.drawArrays(mode,0,data.length/7);gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
const moteProg=prog(`uniform mat4 VP;uniform float time,size;out float al;
float h(float n){return fract(sin(n)*43758.5453);}
void main(){float i=float(gl_VertexID);vec3 q=vec3(h(i)*16.-8.,fract(h(i+1.)+time*(.008+.012*h(i+2.)))*5.,h(i+3.)*13.-7.);q.x+=sin(time*.3+i)*.3;
 gl_Position=VP*vec4(q,1);gl_PointSize=clamp(size/gl_Position.w,1.,5.);al=.3*sin(q.y*.628);}`,
`in float al;out vec4 o;void main(){o=vec4(1.,.9,.7,al*smoothstep(.5,.1,length(gl_PointCoord-.5)));}`),moteVao=gl.createVertexArray();
function drawMotes(cam){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);gl.depthMask(false);
 moteProg.use({VP:cam.VP,time:performance.now()/1000,size:ch*.03});gl.bindVertexArray(moteVao);gl.drawArrays(gl.POINTS,0,500);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null)}
const fx={list:[],
 clear(){this.list=[]},
 burst(kind,at,follow){this.list.push({kind,at:[...at],follow,t:0,life:kind=='flame'?1.3:.8,seed:random()*9})},
 spark(p,v,color,life=.6,size=1){this.list.push({kind:'spark',p:[...p],v,color,t:0,life})},
 step(dt){for(const e of this.list){e.t+=dt;if(e.kind=='spark'){e.v[1]-=6*dt;e.p=add(e.p,e.v,dt)}
   if(e.kind=='flame'&&e.follow){const p=e.follow();for(let i=0;i<2;i++)this.spark(add(p,[random()-.5,random()-.5,random()-.5],.16),[random()-.5,.8+random(),random()-.5],random()<.5?[1,.55,.1]:[.25,1,.45],.45)}}
  this.list=this.list.filter(e=>e.t<e.life)},
 draw(cam){const dots=[],tris=[],lines=[],V=(a,p,c,al)=>a.push(...p,...c,al),green=[.2,1,.5];
  for(const e of this.list){const u=e.t/e.life,a=1-u;
   if(e.kind=='spark'){V(dots,e.p,e.color,a);continue}
   const gold=[.15,1,.42],white=[.72,1,.78],blue=[.05,.85,.3],[x,,z]=e.at,P=(t,r,y)=>[x+cos(t)*r,y,z+sin(t)*r];
   const ring=(r,w,col,al)=>{for(let i=0;i<48;i++){const s=i/48*2*PI,t=(i+1)/48*2*PI;for(const[q,o]of[[P(s,r,.02),al],[P(s,r-w,.02),0],[P(t,r,.02),al],[P(t,r,.02),al],[P(s,r-w,.02),0],[P(t,r-w,.02),0]])V(tris,q,col,o)}};
   const out=1-a*a*a;for(let i=0;i<24;i++){const s=i/24*2*PI,t=(i+1)/24*2*PI,r=.55*a+.1;for(const[q,o]of[[P(s,r,0),a*.4],[P(t,r,0),a*.4],[P(s,r,3),0],[P(s,r,3),0],[P(t,r,0),a*.4],[P(t,r,3),0]])V(tris,q,gold,o)}ring(.25+out*2.2,.35*a,gold,a*.9);ring(.15+out*1.3,.15*a,white,a*.8);
   if(e.kind=='ring')for(let i=0;i<24;i++){const t=i/24*2*PI+u;V(lines,P(t,.45,0),gold,a);V(lines,P(t,.45+u*.3,.4+out*2*(i%2?1:.6)),white,0)}
   if(e.kind=='flame')for(let k=0;k<3;k++)for(let j=0;j<30;j++){const q=n=>P(k*2.1+n*.25+u*9,.6-n*.008,n*.075*min(1,u*2.5)),col=k%2?white:gold;V(lines,q(j),col,a);V(lines,q(j+1),col,a)}
   if(e.kind=='bolt')for(let k=0;k<7;k++){let p=P(k*.9+e.seed,.55,0);for(let j=0;j<8;j++){const n=[p[0]+(random()-.5)*.28,p[1]+.3,p[2]+(random()-.5)*.28];V(lines,p,blue,a);V(lines,n,white,a);p=n}}}
  drawMotes(cam);
  drawStrips(cam,tris,gl.TRIANGLES,true);drawStrips(cam,lines,gl.LINES,true);drawStrips(cam,dots,gl.POINTS,true,ch*.11)}};
// ---------- Audio
let audio=null,muted=false;
function unlockAudio(){try{audio??=new(window.AudioContext||window.webkitAudioContext)();if(audio.state=='suspended')audio.resume()}catch{}}
function tone(f0,f1,dur,vol,type='sine',delay=0){if(!audio||muted)return;const t=audio.currentTime+delay,o=audio.createOscillator(),g=audio.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(max(20,f1),t+dur);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(audio.destination);o.start(t);o.stop(t+dur+.02)}
function noise(dur,vol,freq,q=1,delay=0){if(!audio||muted)return;const n=audio.sampleRate*dur|0,buf=audio.createBuffer(1,n,audio.sampleRate),d=buf.getChannelData(0);for(let i=0;i<n;i++)d[i]=(random()*2-1)*pow(1-i/n,2);
 const s=audio.createBufferSource(),f=audio.createBiquadFilter(),g=audio.createGain();s.buffer=buf;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f).connect(g).connect(audio.destination);s.start(audio.currentTime+delay)}
const sfx={
 dribble(){tone(150,55,.11,.28);noise(.05,.25,900)},
 floor(v){tone(130,50,.14,min(.35,v*.05));noise(.06,min(.3,v*.04),700)},
 rim(v){const a=min(.22,v*.05);for(const f of[412,663,1090])tone(f,f*.985,.35,a*.6,'triangle')},
 board(v){tone(210,90,.16,min(.35,v*.07));noise(.08,.2,400)},
 swish(clean){noise(clean?.3:.18,clean?.55:.25,clean?4200:1700,.8)},
 green(){tone(110,36,.55,.6);for(const[f,d]of[[880,0],[1320,.05],[1760,.1]])tone(f,f,.32,.13,'triangle',d);noise(.25,.2,6000,.7)},
 slam(){tone(90,30,.6,.7);noise(.25,.5,300);this.rim(5)},
 squeak(){tone(1700,2300,.06,.025,'sawtooth')},
 ui(){tone(520,780,.07,.08,'triangle')}};
// ---------- Curved shot meter drawn beside the shooter
const overlay=document.getElementById('meter'),ctx=overlay.getContext('2d');
function drawMeter(info){
 const dpr=min(devicePixelRatio,2),w=innerWidth*dpr|0,h=innerHeight*dpr|0;if(overlay.width!=w||overlay.height!=h){overlay.width=w;overlay.height=h}
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,innerWidth,innerHeight);if(!info||!info.at)return;
 const{at,u,window:win,result,contest,style}=info,R=62,x=clamp(at[0]+56,70,innerWidth-80),y=clamp(at[1],130,innerHeight-90),green=result=='green';
 const P=f=>style=='arc'?[x-40+cos(PI*.36-f*PI*.72)*R,y+sin(PI*.36-f*PI*.72)*R]:style=='ring'?[x+cos(PI/2+f*PI*1.8)*34,y+sin(PI/2+f*PI*1.8)*34]:style=='flat'?[at[0]-60+f*120,y-100]:[x,y+60-f*120];
 const line=(f0,f1,color,width)=>{if(f1<=f0)return;ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();for(let i=0;i<=30;i++){const p=P(f0+(f1-f0)*i/30);i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])}ctx.stroke()};
 ctx.lineCap='butt';line(0,1,'#1b1430',16);line(0,1,'#ffffff30',10);line(1-win,1,'#3ddc6e',10);
 if(green){ctx.shadowColor='#2bff88';ctx.shadowBlur=24}line(0,u,green?'#20f07a':result?'#ff5d4a':'#fff4e0',green?12:6);
 const k=P(u);ctx.fillStyle=green?'#20f07a':'#fff';ctx.beginPath();ctx.arc(k[0],k[1],6,0,PI*2);ctx.fill();ctx.shadowBlur=0;
 ctx.font='800 16px "Big Shoulders Display",Impact,sans-serif';ctx.fillStyle='#fff4e0';ctx.textAlign='left';ctx.shadowColor='#1b1430';ctx.shadowBlur=5;
 if(contest>.02)ctx.fillText(`${Math.round(contest*100)}% contested`,clamp(x+4,4,innerWidth-110),y+R+16);ctx.shadowBlur=0}

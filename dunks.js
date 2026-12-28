'use strict';
// Full-body dunks. Ball keys: gather, load, cock-back, then slam (u=.34 takeoff, SLAM on the rim).
const DUNK_T=1.65,SLAM=.62,DG=.42,DA=.6; // gather seconds, takeoff-to-rim seconds
Object.assign(DUNKS,{});for(const k of Object.keys(DUNKS))delete DUNKS[k];
// cock: ball at full wind-up [side,height,front]; lean<0 arches back; legs: [raise,back] per leg
Object.assign(DUNKS,{
 hammer:{name:'NBA Hammer',path:[[.42,[.34,1.45,.3]],[.48,[.36,2.05,0]],[.54,[.34,1.98,-.36]]],lean:-.34,crunch:.34,tilt:-.1,twist:.35,r:[.42,.42],l:[.12,.02]},
 backscratcher:{name:'Backscratcher',path:[[.42,[.08,1.6,.34]],[.48,[.06,2.08,0]],[.54,[.04,1.55,-.36]],[.57,[.04,1.58,-.36]]],lean:-.55,crunch:.38,tilt:0,twist:0,r:[.68,.34],l:[.66,.34],elbowUp:1},
 windmill:{name:'2-Hand Windmill',two:1,path:[[.4,[.05,1.05,.42]],[.45,[.46,1.15,.1]],[.49,[.5,1.65,-.3]],[.53,[.12,2.2,-.26]],[.56,[-.34,2.0,.12]],[.59,[-.08,2.25,.25]]],lean:-.24,crunch:.3,tilt:.16,twist:-.3,r:[.34,.36],l:[.2,.12]},
 tomahawk:{name:'Tomahawk',path:[[.43,[.2,1.55,.36]],[.5,[.22,2.14,-.2]],[.55,[.2,1.84,-.4]]],lean:-.38,crunch:.32,tilt:0,twist:.22,r:[.46,.38],l:[.46,.38]},
 tomahawk2:{name:'Two-Hand Tomahawk',two:1,path:[[.43,[0,1.55,.4]],[.5,[0,2.2,-.12]],[.55,[0,1.82,-.38]]],lean:-.42,crunch:.34,tilt:0,twist:0,r:[.56,.36],l:[.56,.36]},
 side:{name:'Side Tomahawk',path:[[.43,[.4,1.3,.3]],[.49,[.7,1.8,0]],[.55,[.6,2.08,-.3]]],lean:-.26,crunch:.28,tilt:-.38,twist:.45,r:[.3,.4],l:[.4,.14]}});
DATA.anims.dunk={mix:{name:'Mix'},...Object.fromEntries(Object.entries(DUNKS).map(([k,v])=>[k,{name:v.name}]))};
for(const m of Object.values(DATA.models))if(m.anim)m.anim.dunk='mix';
function dunkFrame(kind,D,u,from,blocked){const all=Object.keys(DUNKS),st=DUNKS[kind]||DUNKS[all[floor(performance.now()/2500)%all.length]],k=D.k,two=!!st.two;
 const J=clamp(3.27-(D.top-.055)-D.upper-D.fore,.75,1.35)+.14,s=clamp((u-.34)/(SLAM-.34),0,1);
 const jump=u<SLAM?J*sin(s*PI/2)+.3*sin(s*PI):u<.74?J-.05*sin(PI*(u-SLAM)/.12):u<.9?J*(1-((u-.74)/.16)**2):0;
 const hip=keyed([[0,.08],[.17,.2],[.3,.44],[.37,.02],[.44,0],[.88,0],[.93,.46],[1,.1]],u)*k,lift=jump-hip;
 // load forward, arch open in the air, then snap the chest and abs through the rim
 const lean=keyed([[0,.2],[.17,.3],[.3,.46],[.4,.06],[.52,st.lean],[.56,st.lean],[SLAM,st.crunch],[.72,.12],[.88,.06],[.93,.36],[1,.12]],u);
 const tilt=keyed([[0,0],[.36,0],[.52,st.tilt],[.57,st.tilt],[.66,0],[1,0]],u),twist=keyed([[0,0],[.36,0],[.52,st.twist],[.56,st.twist],[SLAM,-st.twist*.6],[.75,0],[1,0]],u);
 const wy=D.pelvis+D.waist+lift,turn=v=>{const x=v[0]*cos(tilt)+v[1]*sin(tilt),y=v[1]*cos(tilt)-v[0]*sin(tilt);return[x,y*cos(lean)-v[2]*sin(lean),v[2]*cos(lean)+y*sin(lean)]},carry=p=>{const r=turn([p[0],p[1]-wy,p[2]]);return[r[0],r[1]+wy,r[2]]};
 const Y=y=>y*k+lift,x=two?0:.24;
 const path=keyedV([[0,from],[.17,[x,1.0*k-hip,.36]],[.3,[x,.92*k-hip,.34]],[.37,[x,Y(1.25),.4]],...st.path.map(([t,p])=>[t,[p[0],Y(p[1]),p[2]]]),[SLAM,[two?0:.13,hoop[1]+.15,.42]]],u);
 const held=smooth((u-.36)/.08)*(1-smooth((u-.57)/.05)),ball=mix3(path,carry(path),held);
 const up=st.elbowUp?smooth((u-.45)/.07)*(1-smooth((u-.58)/.04)):0;
 const elbow=sd=>{const p=keyedV([[0,[1,-.5,-.5]],[.33,[1,-.6,-.2]],[.45,[.55,-.1,1]],[.54,[.6,.3,1]],[SLAM,[1,-.1,.4]]],u);return mix3([-sd*p[0],p[1],p[2]],[-sd*.15,.5,1],up)};
 const hold=(n,sd)=>{const h=grip(ball,turn(n),sd,turn([0,.8,.6]));h.pole=elbow(sd);return h};
 const main=two?hold([1,.05,0],1):hold(norm(mix3([.8,.3,0],[0,.5,-.8],held)),1);
 // the off arm swings down and behind to counter the wind-up, then whips forward
 const free={w:carry(keyedV([[0,[-.32,1*k,.2]],[.3,[-.34,1.05*k-hip,-.25]],[.42,[-.3,Y(1.9),.35]],[.53,[-.58,Y(1.6),.22]],[SLAM,[-.5,Y(1.05),-.25]],[.72,[-.45,Y(1.2),.1]],[1,[-.34,.95*k,.08]]],u)),f:norm(turn([-.25,.2,1])),n:[1,0,0],pole:[1,-.6,-.4]};
 const sag=rimState.pitch*.4,rimH=sd=>({w:[sd*.21,hoop[1]-.01-sag,.22],f:norm([0,-.2,1]),n:[0,-1,0],pole:[-sd,-.3,.35]}),land=sd=>({w:[sd*.44*k,1.12*k-hip,.26],f:norm([sd*.2,-.4,1]),n:[-sd,0,0],pole:[-sd,-.4,-.5]});
 const w=blocked?0:smooth((u-SLAM+.025)/.05),off=smooth((u-.75)/.11),rest=smooth((u-.93)/.07),end=(h,sd)=>mixHand(mixHand(h,land(sd),off),restHand(sd,k,hip),rest);
 const sw=u>SLAM?sin((u-SLAM)*22)*max(0,1-(u-SLAM)/.22):0;
 const legs=[[st.r,1],[st.l,-1]].map(([[h,b],sd])=>keyedV([[0,[sd*.17,0,0]],[.17,[sd*.2,0,sd*.14]],[.34,[sd*.2,0,0]],[.43,[sd*.18,.12,.08*sd]],[.54,[sd*.19,h,-b]],[.57,[sd*.19,h,-b]],[SLAM,[sd*.19,h*.4,.12]],[.74,[sd*.2,.1,.06]],[.9,[sd*.23,0,.05]],[1,[sd*.23,0,.04]]],u)).map(q=>[q[0],q[1],q[2]+sw*.18]);
 return{pose:{b:[hip,0,0,lean-sw*.1,tilt,twist,0,keyed([[0,0],[.34,.1],[.53,-.3],[SLAM,.22],[1,0]],u)],h:[end(mixHand(main,rimH(1),w),1),end(two?mixHand(hold([-1,.05,0],-1),rimH(-1),w):free,-1)]},ball,jump,legs}}

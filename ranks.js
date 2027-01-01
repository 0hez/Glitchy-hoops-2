'use strict';
// Park REP ranks (I-III), 3D reward models (same parts in game and in previews), backpack try-on.
(()=>{
const get=k=>{try{return localStorage.getItem(k)}catch{}},put=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
const N=window.RANKS=['Rookie','Pro','Star','All-Star','Elite','Superstar','Master','Legend'],RN=window.ROMAN3=['I','II','III'];
const B=[0,100,300,700,1500,3000,5000,8000,14000];
const need=window.stepNeed=i=>Math.round(B[i/3|0]+(B[(i/3|0)+1]-B[i/3|0])*(i%3)/3);
window.totalRep=()=>Object.keys(CHARS).reduce((t,k)=>t+(window.GHH.store[k]?.rep||0),0);
const step=window.myStep=()=>{let i=0;while(i<23&&window.totalRep()>=need(i+1))i++;return i};
window.myBan=()=>{const b=Math.floor(+get('ghh-ban')||0),i=step(),t=(i/3|0)+1;return b&&b<t?b+.2:t+(i%3)/10};
const ITEM={9:['flip','Backflip'],12:['gold','Gold backpack'],15:['scooter','Scooter'],18:['gscooter','Gold scooter'],21:['jet','Jetpack']};
const reward=window.reward=i=>{const t=i/3|0,s=i%3,vc=s?100*(s+1)/2*(t+1):t?250*2**(t-1):0,it=ITEM[i];return{vc,id:it?.[0]||(vc?'vc':''),text:[vc?vc.toLocaleString()+' VC':'',it?.[1]].filter(Boolean).join(' + ')||'Starting rank'}};
// ---------- shapes
const pw=(v,e)=>Math.sign(v)*Math.abs(v)**e;
function gen(nu,nv,f){const v=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++)v.push(...f(i/nu,j/nv));for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;ix.push(a,b,a+1,a+1,b,b+1)}return{v,ix}}
const ell=(e1,e2)=>gen(16,12,(u,w)=>{const a=u*2*Math.PI,b=(w-.5)*Math.PI,cb=Math.cos(b),sb=Math.sin(b),ca=Math.cos(a),sa=Math.sin(a);
 const n=[pw(cb,2-e1)*pw(ca,2-e2),pw(sb,2-e1),pw(cb,2-e1)*pw(sa,2-e2)],l=Math.hypot(...n)||1;return[.5*pw(cb,e1)*pw(ca,e2),.5*pw(sb,e1),.5*pw(cb,e1)*pw(sa,e2),n[0]/l,n[1]/l,n[2]/l]});
const SH={box:ell(.25,.25),soft:ell(.55,.45),cyl:ell(.15,1),ball:ell(1,1),
 ring:gen(20,8,(u,w)=>{const a=u*2*Math.PI,b=w*2*Math.PI,r=.4+.1*Math.cos(b);return[.1*Math.sin(b),r*Math.cos(a),r*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a),Math.cos(b)*Math.sin(a)]})};
// ---------- models: [shape,x(right),y(up),z(forward),width,height,depth,colour,tilt]
const DARK=[.025,.025,.03],GREY=[.16,.17,.19],CHROME=[.6,.63,.68],WHITE=[.85,.86,.9],RED=[.62,.02,.04],GOLD=[.93,.62,.08],BLUE=[.025,.1,.48],NAVY=[.012,.04,.2],ORANGE=[.9,.3,.02];
const pack=(c,d)=>[['soft',0,0,0,.34,.44,.17,c],['soft',0,.15,-.02,.32,.16,.19,d],['box',0,-.08,-.095,.25,.2,.07,d],['box',0,.022,-.132,.22,.012,.012,CHROME],['box',.1,.005,-.14,.018,.04,.01,CHROME],['box',0,.085,-.115,.29,.012,.012,CHROME],['box',0,-.155,-.135,.22,.022,.008,WHITE],['ball',0,-.07,-.135,.07,.07,.025,ORANGE],['ring',0,.25,0,.1,.11,.11,DARK],
 ...[-1,1].flatMap(s=>[['soft',s*.19,-.09,0,.075,.2,.12,d],['box',s*.19,.012,0,.08,.018,.125,DARK],['box',s*.12,.215,.13,.055,.03,.24,DARK],['box',s*.12,.06,.255,.055,.32,.025,DARK],['box',s*.12,.02,.272,.065,.05,.012,CHROME],['box',s*.15,-.13,.14,.03,.05,.28,DARK,-.35]])];
const wheel=z=>[['ring',0,.1,z,.09,.2,.2,DARK],['cyl',0,.1,z,.07,.11,.11,CHROME,0,1],['ball',0,.1,z,.1,.04,.04,GREY]];
const scoot=c=>[['box',0,.13,0,.2,.045,.72,c],['box',0,.156,-.02,.17,.012,.6,DARK],...wheel(.52),...wheel(-.44),['soft',0,.215,-.43,.11,.035,.22,c,.25],['box',0,.17,-.54,.08,.03,.02,RED],['box',0,.17,.4,.08,.07,.14,c,-.5],['cyl',0,.62,.47,.055,1,.055,CHROME,-.1],['cyl',0,.35,.495,.075,.34,.075,c,-.1],['cyl',0,1.12,.42,.035,.58,.035,GREY,0,1],['cyl',-.27,1.12,.42,.052,.14,.052,DARK,0,1],['cyl',.27,1.12,.42,.052,.14,.052,DARK,0,1],['ball',0,1.04,.48,.08,.08,.06,WHITE]];
const jet=f=>[['box',0,0,.02,.24,.34,.09,GREY],['ball',0,.05,-.05,.09,.09,.05,[.05,.7,.9]],['box',0,-.08,-.045,.14,.025,.03,RED],...[-1,1].flatMap(s=>[['cyl',s*.15,0,-.06,.15,.46,.15,CHROME],['ball',s*.15,.23,-.06,.14,.14,.14,RED],['cyl',s*.15,.1,-.06,.158,.035,.158,RED],['cyl',s*.15,-.13,-.06,.158,.035,.158,DARK],['cyl',s*.15,-.26,-.06,.09,.09,.09,DARK],['ball',s*.15,-.38-f*.04,-.06,.085,.22+f*.12,.085,ORANGE],['ball',s*.15,-.34,-.06,.05,.13+f*.08,.05,[1,.85,.25]],['box',s*.1,.03,.14,.04,.34,.02,DARK],['box',s*.1,.19,.08,.04,.025,.15,DARK]])];
const coins=()=>[[-.17,4],[.02,7],[.2,3]].flatMap(([x,n],j)=>Array.from({length:n},(_,i)=>['cyl',x+(i%2)*.008,-.2+i*.055,j==1?-.06:.06,.2,.048,.2,i%2?GOLD:[.75,.45,.03]]));
const man=()=>[['soft',0,.08,0,.24,.34,.15,BLUE],['ball',0,.33,0,.15,.16,.15,[.28,.13,.07]],['soft',0,-.13,0,.22,.14,.15,NAVY],...[-1,1].flatMap(s=>[['cyl',s*.16,.1,.05,.07,.26,.07,[.28,.13,.07],.6],['cyl',s*.07,-.25,.08,.09,.24,.09,NAVY,1],['cyl',s*.07,-.33,.1,.075,.24,.075,[.28,.13,.07],-.5],['box',s*.07,-.44,.04,.09,.06,.17,WHITE,-.5]])];
const model=(id,f)=>id=='pack'?pack(BLUE,NAVY):id=='gold'?pack(GOLD,[.5,.3,.02]):id=='scooter'?scoot(RED):id=='gscooter'?scoot(GOLD):id=='jet'?jet(f):id=='flip'?man():coins();
// part axes: tilt turns around the right axis; "side" lays a cylinder along it
const axes=(R,U,F,t=0,side)=>{const c=Math.cos(t),s=Math.sin(t),u=U.map((v,i)=>v*c+F[i]*s),f=F.map((v,i)=>v*c-U[i]*s);return side?[u,R.map(v=>-v),f]:[R,u,f]};
const meshes={};
window.drawGear=(id,y,lift=0)=>{const F=actorFwd(me.yaw),R=actorRight(me.yaw);
 for(const[k,x,py,z,w,h,d,col,t,side]of model(id,Math.random())){const m=meshes[k]||=mesh(SH[k].v,SH[k].ix);
  drawObj(m,[me.x+R[0]*x+F[0]*z,y+py+lift,me.z+R[2]*x+F[2]*z],side?[h,w,d]:[w,h,d],6,axes(R,[0,1,0],F,t,side).flat(),col)}};
// ---------- the same models drawn on a little canvas
function paint(cv,now){const id=cv.dataset.id,g=cv.getContext('2d'),S=cv.width,yaw=now/1400+(id=='pack'||id=='gold'?0:.9),cy=Math.cos(yaw),sy=Math.sin(yaw),flip=id=='flip'?now/350:0;
 const big=id=='scooter'||id=='gscooter',zoom=S*(big?.68:id=='vc'?1.6:1.25),mid=big?.6:0,tris=[];
 const view=p=>{let[x,y,z]=p;if(flip){[y,z]=[y*Math.cos(flip)-z*Math.sin(flip),y*Math.sin(flip)+z*Math.cos(flip)]}
  const a=x*cy+z*sy,b=-x*sy+z*cy;return[a,y*.94-b*.34,y*.34+b*.94]};
 for(const[k,x,py,z,w,h,d,col,t,side]of model(id,Math.random())){const{v,ix}=SH[k],A=axes([1,0,0],[0,1,0],[0,0,1],t,side),size=side?[h,w,d]:[w,h,d],pts=[],ns=[];
  for(let i=0;i<v.length;i+=6){const p=[x,py-mid,z],n=[0,0,0];for(let a=0;a<3;a++)for(let c=0;c<3;c++){p[c]+=A[a][c]*v[i+a]*size[a];n[c]+=A[a][c]*v[i+3+a]/size[a]}
   const l=Math.hypot(...n)||1;pts.push(view(p));ns.push(view(n.map(q=>q/l)))}
  for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],n=[0,1,2].map(q=>(ns[a][q]+ns[b][q]+ns[c][q])/3);if(n[2]<-.15)continue;
   const p=[pts[a],pts[b],pts[c]],lit=Math.max(0,-n[0]*.4+n[1]*.6+n[2]*.7),spec=Math.max(0,lit)**14*.5;
   tris.push([p[0][2]+p[1][2]+p[2][2],p,`rgb(${col.map(q=>Math.min(255,255*(Math.pow(q,.6)*(.3+.75*lit)+spec))|0)})`])}}
 g.clearRect(0,0,S,S);g.lineWidth=.7;
 for(const[,p,c]of tris.sort((a,b)=>a[0]-b[0])){g.fillStyle=g.strokeStyle=c;g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](S/2+q[0]*zoom,S/2-q[1]*zoom));g.closePath();g.fill();g.stroke()}}
window.preview3d=(id,size=110)=>{const c=el('canvas',{className:'p3',width:size*2,height:size*2});c.dataset.id=id;c.style.cssText=`position:static;inset:auto;z-index:auto;background:none;transform:none;width:${size}px;height:${size}px;flex:none`;return c};
let last=0;(function loop(now){requestAnimationFrame(loop);if(now-last<66)return;last=now;for(const c of document.querySelectorAll('canvas.p3')){const r=c.getBoundingClientRect();if(r.width&&r.bottom>0&&r.top<innerHeight)paint(c,now)}})(0);
// ---------- backpacks live in the player's appearance, off until picked
const PACKS=[['gold','Gold backpack',12]];
if(get('ghh-pack')=='pack')put('ghh-pack','');
const seen=id=>(get('ghh-seen')||'').split(',').includes(id),fresh=()=>PACKS.filter(([id,,i])=>step()>=i&&!seen(id));
for(const p of[PANELS.builder,PANELS.locker])p.tabs.Backpack=['hero','idle'];
const draw=renderTab;renderTab=()=>{if(ui.tab!='Backpack')return draw();
 const cur=get('ghh-pack')||'';$('pbody').replaceChildren(...[['','No backpack',0],...PACKS].map(([id,name,i])=>{const open=step()>=i;
  const b=el('button',{type:'button',className:'gear'+(cur==id?' on':'')+(id&&open&&!seen(id)?' newdot':''),disabled:!open,onclick:()=>{put('ghh-pack',id);if(id&&!seen(id))put('ghh-seen',(get('ghh-seen')||'')+','+id);renderTab()}},el('span',{textContent:open?name:`🔒 ${name} · ${N[i/3|0]} ${RN[i%3]}`}));
  if(id)b.prepend(window.preview3d(id,84));return b}))};
const css=document.createElement('style');css.textContent=`.gear{display:flex;align-items:center;gap:10px;width:100%;margin:6px 0;padding:8px;border-radius:12px;border:2px solid #fff4;background:#141826;color:#fff;font:800 14px system-ui}.gear.on{border-color:#3ee06a}
.newdot{position:relative}.newdot::after{content:'';position:absolute;top:3px;right:3px;width:10px;height:10px;border-radius:50%;background:#ff1f3d;box-shadow:0 0 0 2px #fff;z-index:3}
#rank{position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:radial-gradient(#2140a8,#05060c 70%);color:#fff;font:900 italic 30px system-ui;text-align:center;padding:20px}
#rank>div{width:min(340px,90vw);animation:pop .8s cubic-bezier(.2,1.6,.4,1)}#rank button{font:800 16px system-ui;padding:12px 30px;border-radius:24px;border:0;background:#fff;color:#111}@keyframes pop{from{scale:.1;rotate:-14deg;opacity:0}}`;document.head.append(css);
setInterval(()=>{const dot=fresh().length>0;for(const b of document.querySelectorAll('#tabs button,#carousel .tile,.box button')){const t=b.querySelector('b')?.textContent||b.textContent;if(/^(Backpack|MyPLAYER|Locker Room|My appearance)$/.test(t))b.classList.toggle('newdot',dot)}
 if($('rank')||game.mode!='menu'&&game.mode!='mypark'&&!game.over)return;
 // anyone paid by the old 8-level system starts from that point
 const had=+(get('ghh-step')??((+get('ghh-claim')||1)-1)*3),i=had+1;if(i>step())return;
 const r=reward(i);put('ghh-step',i);profile.vc+=r.vc;saveProfile();header();
 const art=el('div');art.innerHTML=window.banSVG(N[i/3|0],(i/3|0)+1+(i%3)/10,'up'+i);
 const o=el('div',{id:'rank'},'RANK UP',art,el('span',{textContent:`${N[i/3|0]} ${RN[i%3]}`}),window.preview3d(r.id||'vc',150),el('span',{textContent:r.text}),el('button',{type:'button',textContent:'Collect',onclick:()=>o.remove()}));document.body.append(o);sfx.green()},700);
const world=drawWorld;drawWorld=(c,s)=>{world(c,s);const id=get('ghh-pack'),menu=game.mode=='menu';if(!id||id=='pack'||cpu||menu&&ui.tab!='Backpack')return;
 obj.use({VP:c.VP,eye:c.eye,ball:s.ball,pl:s.a,pl2:s.b});window.drawGear(id,1.25*me.character.dims.k,window.rideLift||0)};
})();

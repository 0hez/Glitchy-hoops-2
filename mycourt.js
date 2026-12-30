// My Court: its own offline place (no online, no MyCAREER)
(()=>{const K=window.parkApi;let on=false,shooting=false,cut=false;
const make=(tag,text,css,fn)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;if(fn)e.onclick=fn;document.body.append(e);e.hidden=true;return e};
const BTN='position:fixed;z-index:30;padding:8px 14px;border-radius:16px;border:1px solid #fff6;background:#000b;color:#fff;font:600 13px sans-serif;',TOP='top:calc(env(safe-area-inset-top) + 116px);';
document.head.insertAdjacentHTML('beforeend','<style>body.mycourt #score,body.mycourt sb,body.mycourt #sb,body.mycourt .sb{display:none!important}.tag.cpu,.tag.cpu *{background:none!important;border:0!important;box-shadow:none!important;animation:none!important}.tag.cpu::before,.tag.cpu::after{content:none!important}.tag.cpu>:not(span){display:none!important}</style>');
const shoot=make('button','Shoot Around',BTN+'right:10px;top:40%',()=>shootaround());
const leave=make('button','Leave',BTN+TOP+'left:10px',()=>gym());
const vs=make('button','Add Defender',BTN+TOP+'right:10px',()=>{window.mcDef=!window.mcDef;rival.place(me.x*.5,me.z-1.6,0)});
const SIGN='position:fixed;z-index:25;transform:translate(-50%,-100%);padding:4px 12px;background:#111c;color:#6ef;border:2px solid #6ef;border-radius:8px;font:800 14px sans-serif;pointer-events:none';
const signs=[0,1,2].map(()=>make('div','MY COURT',SIGN));
const film=make('div','','position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;color:#fff;font:900 36px sans-serif;pointer-events:none;background:radial-gradient(#6ef,#013 60%,#000)');
film.style.display='none';let warp=null,armed=true,spots=[],saved=null;
const restore=()=>{if(!saved)return;K.C=saved[0];K.B.splice(0,4,...saved[1]);K.P.splice(0,3,...saved[2]);saved=null};
const off=()=>{restore();on=false;window.mcDef=false;document.body.classList.remove('mycourt')};
const begin=startMode;
startMode=m=>{off();armed=false;begin(m)};
function enter(m){show('play');startMode(m);selecting=false;sel.hidden=true;on=true;window.ghOnline=null;document.body.classList.add('mycourt');$('msg').textContent=''}
function gym(){shooting=false;enter('mypark');saved=[K.C,[...K.B],[...K.P]];K.C=[];K.B.splice(0,4,-12,12,-9,16);K.P.splice(0,3,999,0,999);me.place(0,9,Math.PI);K.camYaw=0;armed=true;$('msg').textContent=''}
function shootaround(){shooting=true;enter('practice')}
function portal(title,then){const run=()=>{film.textContent=title;film.style.display='flex';film.animate([{clipPath:'circle(0%)'},{clipPath:'circle(100%)'}],500);setTimeout(()=>{then();film.animate([{opacity:1},{opacity:0}],800).onfinish=()=>{film.style.display='none';warp=null}},1300)};warp={t:0,run}}
const endP=endPossession;
endPossession=(...a)=>{if(!on)return endP(...a);const d=window.mcDef;window.mcDef=false;try{endP(...a)}finally{window.mcDef=d}};
const places=()=>{const s=K.map=='city'?[10.5,42]:[-7.5,16],c=(x,z)=>[clamp(x,K.B[0]+2,K.B[1]-2),clamp(z,K.B[2]+2,K.B[3]-2)];return[c(s[0]+4,s[1]),c(K.B[0]+4,K.B[3]-4),c(K.B[1]-4,K.B[3]-4)]};
const upd=update;
update=dt=>{if(on&&game.mode!=(shooting?'practice':'mypark'))off();
 if(warp){input.x=input.y=0;input.shoot=false;if(warp.dir&&warp.t<.8){const a=K.camYaw,d=warp.dir*.7;input.x=-d*Math.sin(a);input.y=d*Math.cos(a)}if(warp.run&&(warp.t+=dt)>.8){warp.run();warp.run=null}}
 upd(dt);
 if(on&&shooting&&typeof cpu!='undefined'&&cpu){cpu=false;game.ball=createBall();game.phase='dribble';game.shot=null;game.handler.reset(1);rival.place(me.x*.5,me.z-1.6,0)}
 const walk=game.mode=='mypark';spots=walk&&!on?places():[];
 shoot.hidden=!on||shooting||!!warp;leave.hidden=vs.hidden=!on||!shooting;
 vs.textContent=window.mcDef?'Remove Defender':'Add Defender';
 if(!walk){signs.forEach(e=>e.hidden=true);return}
 const list=on?[[9,-6]]:spots,hit=list.find(p=>Math.hypot(me.x-p[0],me.z-p[1])<1),near=!!hit;
 if(!near)armed=true;else if(armed&&!warp){armed=false;on?portal('MY PARK',()=>{startMode('mypark');selecting=false;sel.hidden=true}):portal('MY COURT',gym);warp.dir=me.z>hit[1]?-1:1}};
const arch=(x,z)=>window.doorPortal(x,z);window.portalCut=(t,f)=>portal(t,f);
function label(e,x,z,m){const v=[0,1,2,3].map(r=>[x,2.5,z,1].reduce((a,c,i)=>a+m[i*4+r]*c,0));e.hidden=v[3]<=0;e.style.left=(v[0]/v[3]*.5+.5)*innerWidth+'px';e.style.top=(.5-v[1]/v[3]*.5)*innerHeight+'px'}
const box=(x,y,z,w,h,d,c,id=6)=>drawObj(cube,[x,y,z],[w,h,d],id,identity3,c);
const G=[.015,.065,.04],M=[.06,.015,.02],R=[.55,.02,.02],W=[.7,.7,.72],TEAL=[.03,.27,.32],DARK=[.018,.02,.026],SOFA=[.25,.29,.34],WOOD=[.28,.13,.04],FLOOR=[.14,.14,.17];
const line=(x,z,w,d)=>box(x,.018,z,w,.004,d,W);
const ring=(cx,cz,r,a0,a1)=>{for(let i=0;i<30;i++){const a=a0+(a1-a0)*(i+.5)/30,s=r*(a1-a0)/30;drawObj(cube,[cx+Math.cos(a)*r,.019,cz+Math.sin(a)*r],[.05,.004,s*1.1],6,[Math.cos(a),0,Math.sin(a),0,1,0,-Math.sin(a),0,Math.cos(a)],W)}};
function sofa(x,z){box(x,.3,z,2.6,.3,.8,SOFA);box(x,.65,z-.32,2.6,.6,.2,SOFA);for(const s of[-1,1]){box(x+s*1.35,.45,z,.15,.45,.8,SOFA);box(x+s*.9,.62,z-.12,.45,.35,.15,TEAL);box(x+s*1.8,.25,z,.5,.5,.5,DARK)}}
const world=drawWorld;
drawWorld=(cam,sh)=>{if(!on){world(cam,sh);if(game.mode=='mypark'){obj.use({VP:cam.VP,eye:cam.eye,ball:sh.ball,pl:sh.a,pl2:sh.b});spots.forEach((p,i)=>{signs[i].textContent='MY COURT';arch(...p);label(signs[i],p[0],p[1],cam.VP)})}return}
 gl.bindFramebuffer(gl.FRAMEBUFFER,out);gl.viewport(0,0,cw,ch);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.clearColor(.01,.012,.016,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 obj.use({VP:cam.VP,eye:cam.eye||[0,4,11],ball:sh.ball,pl:sh.a,pl2:sh.b});
 box(0,-.03,-.4,17,.08,12.4,G);box(0,-.02,-9,24,.08,4.8,FLOOR);box(0,.0,-6.7,17,.1,.35,DARK);
 box(0,.014,-3.6,4.9,.004,5.6,M);for(const s of[-1,1]){line(s*2.45,-3.6,.07,5.6);line(s*1.9,-3.6,.05,5.6);for(let i=0;i<4;i++)line(s*2.65,-5+i*.9,.3,.05)}
 line(0,-.8,4.9,.07);line(0,-6.4,17,.07);ring(0,-.8,1.8,0,Math.PI);ring(0,-5.9,6.7,.22,Math.PI-.22);
 for(let i=0;i<22;i++){const a=i/22*Math.PI*2;box(Math.cos(a)*1.1,.02,4.6+Math.sin(a)*1.1,.9,.004,.9,R)}
 box(0,.024,4.6,2.1,.004,1.3,R);box(0,.028,4.6,.35,.004,1.4,W);ring(0,4.6,2,0,Math.PI*2);line(0,4.6,17,.05);
 box(0,-.09,3,26,.08,30,FLOOR);box(0,5,-11.3,26,10,.2,TEAL);if(cam.eye[2]<17.8)box(0,5,18,26,10,.2,DARK);if(cam.eye[1]<9.8)box(0,10,3,26,.2,30,DARK);
 for(const x of[-6,0,6])for(let z=-7;z<12;z+=5)box(x,9.85,z,2.4,.08,.6,[1,.95,.85],7);
 drawObj(cube,[0,3.45,-6.45],[1.8,1.1,.05],3);for(let i=-11;i<=11;i++){const a=(i%2?.45:-.35);drawObj(cube,[i,3,-11.15],[.08,6.6,.05],6,[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1],DARK)}
 for(const s of[-1,1]){if(cam.eye[0]*s<12.8)box(s*13,5,3,.3,10,30,DARK);box(s*1.9,4,-6.5,.08,4,.08,DARK)}
 box(4.6,1.6,-10,4.6,3.2,.5,DARK);box(4.6,1.6,-9.7,3.4,1.7,.1,WOOD);for(let i=0;i<8;i++){box(3.4+i*.35,3.1-(i%2)*.2,-9.4,.07,.14,.07,[1,.8,.5],7)}
 box(-4.6,.6,-10.4,6,1.2,.4,DARK);for(const x of[-4,-2.4])box(x,.75,-10,.7,1.5,.5,DARK);
 sofa(4.6,-9);sofa(-5.6,-9);box(-4,.42,-8.5,.8,.12,1.3,SOFA);box(-5.8,.3,-7.8,1.6,.4,.7,SOFA);for(const x of[3.7,5.5])box(x,.35,-7.8,.8,.45,.7,[.02,.025,.06]);
 // big MY COURT sign: dark plaque, gold frame, glowing block letters
 const F={M:'10001110111010110001',Y:'10001010100010000100',C:'11111100001000011111',O:'11111100011000111111',U:'10001100011000111111',R:'11110111101010010010',T:'11111001000010000100'};
 const GOLD=[.75,.48,.08];box(0,4.75,-10.66,7.3,1.15,.12,[.012,.014,.02]);for(const y of[4.14,5.36])box(0,y,-10.57,7.45,.07,.08,GOLD,7);for(const x of[-3.7,3.7])box(x,4.75,-10.57,.07,1.29,.08,GOLD,7);
 [...'MY COURT'].forEach((ch,n)=>{const g=F[ch];if(g)for(let i=0;i<20;i++)if(g[i]=='1')box((n-3.5)*.84+(i%5-2)*.13,5.02-(i/5|0)*.18,-10.55,.13,.18,.1,[1,.93,.75],7)});
 // fancy lounge: wood slat walls, marble decks, cushions, gold legs, plants, lamps, trophies
 const LEA=[.42,.4,.36],LEAF=[.02,.16,.05];
 for(const x of[-5.6,4.6]){box(x,.036,-8.7,5,.02,3.2,[.3,.29,.28]);box(x,.05,-7.12,5,.03,.06,GOLD,7);
  for(let i=-8;i<=8;i++)box(x+i*.3,2.55,-10.62,.14,2.3,.1,i%2?[.2,.085,.025]:[.27,.12,.035]);
  for(let i=-1;i<=1;i++){box(x+i*.82,.52,-8.95,.78,.17,.66,LEA);box(x+i*.82,.82,-9.17,.76,.46,.17,LEA)}
  for(const k of[-1,1]){for(const z of[-9.3,-8.65])box(x+k*1.25,.09,z,.08,.18,.08,GOLD);
   const px=x+k*2.55;drawObj(cyl,[px,.3,-9.6],[.55,.6,.55],6,identity3,[.6,.58,.54]);for(const[a,b,c,r]of[[0,1,0,.75],[-.2,1.3,.1,.5],[.22,1.45,-.05,.45],[0,1.75,0,.38]])drawObj(sphere,[px+a,b,-9.6+c],[r,r,r],6,identity3,LEAF)}
  box(x,.47,-7.75,1.7,.07,.75,[.7,.68,.66]);box(x,.24,-7.75,1.4,.4,.08,GOLD);box(x-.4,.56,-7.75,.35,.1,.26,TEAL);drawObj(sphere,[x+.35,.62,-7.75],[.24,.24,.24],6,identity3,GOLD);
  box(x,2.65,-10.45,3,.07,.35,DARK);for(let i=-2;i<=2;i++){box(x+i*.6,2.76,-10.4,.2,.14,.2,DARK);drawObj(cyl,[x+i*.6,3,-10.4],[.07,.34,.07],6,identity3,GOLD);drawObj(sphere,[x+i*.6,3.25,-10.4],[.24,.24,.24],7,identity3,GOLD)}
  for(const k of[-1,1]){drawObj(cyl,[x+k*.9,6.4,-8.6],[.02,4.4,.02],6,identity3,DARK);drawObj(sphere,[x+k*.9,4.15,-8.6],[.3,.3,.3],7,identity3,[1,.8,.45])}}
 // depth: plank shades, padded walls, pilasters, ceiling beams, bleachers, soft shadows
 for(let i=0;i<22;i++)box(-10.5+i,-.035,11.9,.98,.02,12.2,i%2?[.16,.075,.025]:[.2,.1,.033]);line(0,6,17,.12);
 for(let i=0;i<17;i++)if(i%2)box(-8+i,.0115,-.4,1,.002,12.4,[.017,.074,.046]);
 for(const[x,z,w,d]of[[4.6,-9,3.4,1.4],[-5.6,-9,3.4,1.4],[-4,-8.5,1.1,1.6],[3.7,-7.8,1,.9],[5.5,-7.8,1,.9]])box(x,.022,z,w,.004,d,[.035,.035,.045]);
 for(const x of[-5.6,4.6]){box(x,.028,-8.3,4.4,.004,2.4,[.11,.07,.05]);box(x,4.4,-9.6,.08,.08,.5,DARK);box(x,4.3,-9.3,.6,.3,.6,[1,.78,.45],7)}
 for(let x=-12;x<=12;x+=4){box(x,5,-10.95,.45,10,.35,[.05,.06,.075]);if(cam.eye[1]<9)box(x,9.55,3,.18,.35,30,[.04,.04,.05])}
 for(let x=-12;x<12;x+=1.5)box(x+.75,.7,-10.9,1.42,1.4,.18,[.02,.09,.14]);
 for(const s of[-1,1])if(cam.eye[0]*s<12.8){for(let r=0;r<4;r++){const x=s*(11.2+r*.5);box(x,.2+r*.2,2,.5,.4+r*.4,11,[.09,.09,.11]);box(x,.43+r*.4,2,.46,.07,11,r%2?[.3,.03,.03]:[.5,.5,.55])}
  for(let z=-8;z<16;z+=4){box(s*12.75,5,z,.3,10,.45,[.05,.06,.075]);box(s*12.82,5.6,z+2,.08,2.2,2.6,[.25,.55,.75],7)}}
 drawObj(cyl,[0,1.7,-7.1],[.32,3.4,.32],6,identity3,[.04,.04,.05]);box(0,.8,-7.1,.6,1.6,.6,[.3,.03,.03]);box(0,3.4,-6.8,.14,.14,.7,DARK);
 arch(9,-6);signs[0].textContent='MY PARK';label(signs[0],9,-6,cam.VP);signs[1].hidden=signs[2].hidden=true};
const tile=document.createElement('button');tile.type='button';tile.innerHTML='<b>My Court</b><span>Your own private gym</span>';tile.onclick=()=>{unlockAudio();portal('MY COURT',gym)};const C=$('carousel'),first=[...C.children].find(t=>!t.hidden&&t.style.display!='none');C.insertBefore(tile,first?first.nextSibling:null);
})();
// roomier controls (no Edit/Swipe), and a plain name under your player in My Court
(()=>{const G=['Crossover','Between','Behind Back','Spin','Lunge','Hop Cross','In and Out','Snatch'];
document.head.insertAdjacentHTML('beforeend','<style>body.mycourt .tag{display:none!important}#pname{position:fixed;z-index:15;transform:translate(-50%,0);color:#fff;font:700 13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none}</style>');
const set=(e,o)=>{for(const k in o)e.style.setProperty(k,o[k],'important')};
setInterval(()=>{for(const e of document.querySelectorAll('#pad button')){const t=e.textContent.trim(),i=G.indexOf(t);
 if(t=='Edit'||t=='Swipe')set(e,{display:'none'});
 else if(i>=0)set(e,{position:'fixed',left:'auto',top:'auto',margin:'0',width:'66px',height:'50px',right:8+(1-i%2)*74+'px',bottom:'calc(env(safe-area-inset-bottom, 0px) + '+(306-(i>>1)*56)+'px)'})}},300);
const tag=document.body.appendChild(document.createElement('div'));tag.id='pname';
const oCam=makeCamera;let cam;makeCamera=(...a)=>cam=oCam(...a);
const oR=render;render=dt=>{oR(dt);const p=document.body.classList.contains('mycourt')&&cam&&cam.project([me.x,0,me.z]);tag.hidden=!p;if(!p)return;
 let n='';try{n=localStorage.getItem('ghh-tag')||''}catch{}
 tag.textContent=n.trim()||me.profile.name||'Player';tag.style.left=p[0]+'px';tag.style.top=p[1]+4+'px'};
})();

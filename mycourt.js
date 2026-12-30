// My Court: its own offline place (no online, no MyCAREER)
(()=>{const K=window.parkApi;let on=false,shooting=false,vsCpu=false,cut=false;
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
const off=()=>{restore();on=false;vsCpu=false;window.mcDef=false;document.body.classList.remove('mycourt')};
const begin=startMode;
startMode=m=>{off();armed=false;begin(m)};
function enter(m){show('play');startMode(m);selecting=false;sel.hidden=true;on=true;vsCpu=m=='park';window.ghOnline=null;document.body.classList.add('mycourt');$('msg').textContent=''}
function gym(){shooting=false;enter('mypark');saved=[K.C,[...K.B],[...K.P]];K.C=[];K.B.splice(0,4,-12,12,-9,16);K.P.splice(0,3,999,0,999);me.place(0,13.5,Math.PI);K.camYaw=0;armed=true;$('msg').textContent=''}
function shootaround(){shooting=true;enter('practice')}
window.myCourtPlay=kind=>{if(kind=='shoot')return shootaround();shooting=true;enter('park')};
function portal(title,then){const run=()=>{film.textContent='';film.style.display='flex';setTimeout(()=>{then();setTimeout(()=>{film.style.display='none';warp=null},120)},120)};warp={t:0,run}}
const endP=endPossession;
endPossession=(...a)=>{if(!on)return endP(...a);const d=window.mcDef;window.mcDef=false;try{endP(...a)}finally{window.mcDef=d}};
const places=()=>[[13.3,window.shopFront-.5]];
const upd=update;
update=dt=>{if(on&&game.mode!=(vsCpu?'park':shooting?'practice':'mypark'))off();
 if(warp){input.x=input.y=0;input.shoot=false;if(warp.dir&&warp.t<.8){const a=K.camYaw,d=warp.dir*.7;input.x=-d*Math.sin(a);input.y=d*Math.cos(a)}if(warp.run&&(warp.t+=dt)>.8){warp.run();warp.run=null}}
 upd(dt);
 // the floor is off limits on foot, same as the park courts
 if(on&&game.mode=='mypark'&&!warp){const dx=7.7-Math.abs(me.x),dz=Math.min(me.z+8,11.7-me.z);if(dx>0&&dz>0){if(dx<dz)me.x=me.x<0?-7.7:7.7;else me.z=me.z<1.85?-8:11.7}}
 if(on&&shooting&&!vsCpu&&typeof cpu!='undefined'&&cpu){cpu=false;game.ball=createBall();game.phase='dribble';game.shot=null;game.handler.reset(1);rival.place(me.x*.5,me.z-1.6,0)}
 const walk=game.mode=='mypark';spots=walk&&!on?places():[];
 shoot.hidden=true;leave.hidden=!on||!shooting;vs.hidden=leave.hidden||vsCpu;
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
 lodge.draw(cam.VP,cam.eye);obj.use({VP:cam.VP,eye:cam.eye,ball:sh.ball,pl:sh.a,pl2:sh.b});drawObj(cube,[0,3.45,-6.45],[1.8,1.1,.05],3);
 arch(9,-6);signs[0].textContent='MY PARK';label(signs[0],9,-6,cam.VP);signs[1].hidden=signs[2].hidden=true};
const tile=document.createElement('button');tile.type='button';tile.innerHTML='<b>My Court</b><span>Your own private gym</span>';tile.onclick=()=>{unlockAudio();portal('MY COURT',gym)};const C=$('carousel'),first=[...C.children].find(t=>!t.hidden&&t.style.display!='none');C.insertBefore(tile,first?first.nextSibling:null);
})();
// roomier controls (no Edit/Swipe), and a plain name under your player in My Court
(()=>{const G=['Crossover','Between','Behind Back','Spin','Lunge','Hop Cross','In and Out','Snatch'];
document.head.insertAdjacentHTML('beforeend','<style>body.mycourt .tag{display:none!important}#pname{position:fixed;z-index:15;transform:translate(-50%,0);color:#fff;font:700 13px sans-serif;text-shadow:0 1px 3px #000;pointer-events:none}</style>');
const set=(e,o)=>{for(const k in o)e.style.setProperty(k,o[k],'important')};
setInterval(()=>{for(const e of document.querySelectorAll('#pad button')){const t=e.textContent.trim(),i=G.indexOf(t);
 if(i>=0)set(e,{position:'fixed',left:'auto',top:'auto',margin:'0',width:'66px',height:'50px',right:8+(1-i%2)*74+'px',bottom:'calc(env(safe-area-inset-bottom, 0px) + '+(306-(i>>1)*56)+'px)'})}},300);
const tag=document.body.appendChild(document.createElement('div'));tag.id='pname';
const oCam=makeCamera;let cam;makeCamera=(...a)=>cam=oCam(...a);
const oR=render;render=dt=>{oR(dt);const p=document.body.classList.contains('mycourt')&&cam&&cam.project([me.x,0,me.z]);tag.hidden=!p;if(!p)return;
 let n='';try{n=localStorage.getItem('ghh-tag')||''}catch{}
 tag.textContent=n.trim()||me.profile.name||'Player';tag.style.left=p[0]+'px';tag.style.top=p[1]+4+'px'};
})();

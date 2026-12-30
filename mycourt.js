// My Court: its own offline place (no online, no MyCAREER)
(()=>{let on=false,shooting=false,cut=false;
const make=(tag,text,css,fn)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;if(fn)e.onclick=fn;document.body.append(e);e.hidden=true;return e};
const BTN='position:fixed;z-index:30;padding:8px 14px;border-radius:16px;border:1px solid #fff6;background:#000b;color:#fff;font:600 13px sans-serif;',TOP='top:calc(env(safe-area-inset-top) + 56px);';
document.head.insertAdjacentHTML('beforeend','<style>body.mycourt #score{display:none!important}.tag.cpu,.tag.cpu *{background:none!important;border:0!important;box-shadow:none!important;animation:none!important}.tag.cpu::before,.tag.cpu::after{content:none!important}.tag.cpu>:not(span){display:none!important}</style>');
const shoot=make('button','Shoot Around',BTN+'right:10px;top:40%',()=>shootaround());
const leave=make('button','Leave',BTN+TOP+'left:10px',()=>gym());
const vs=make('button','Add Defender',BTN+TOP+'right:10px',()=>{window.mcDef=!window.mcDef;rival.place(me.x*.5,me.z-1.6,0)});
const SIGN='position:fixed;z-index:25;transform:translate(-50%,-100%);padding:4px 12px;background:#111c;color:#6ef;border:2px solid #6ef;border-radius:8px;font:800 14px sans-serif;pointer-events:none';
const signs=[0,1,2].map(()=>make('div','MY COURT',SIGN));
const film=make('div','','position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;color:#fff;font:900 36px sans-serif;pointer-events:none;background:radial-gradient(#6ef,#013 60%,#000)');
film.style.display='none';let warp=null,armed=true,spots=[],saved=null;
const restore=()=>{if(!saved)return;[COURTS]=[saved[0]];BOUND.splice(0,4,...saved[1]);PORTAL.splice(0,3,...saved[2]);saved=null};
const off=()=>{restore();on=false;window.mcDef=false;document.body.classList.remove('mycourt')};
const begin=startMode;
startMode=m=>{off();armed=false;begin(m)};
function enter(m){startMode(m);selecting=false;sel.hidden=true;on=true;window.ghOnline=null;document.body.classList.add('mycourt');$('msg').textContent=''}
function gym(){shooting=false;enter('mypark');saved=[COURTS,[...BOUND],[...PORTAL]];COURTS=[];BOUND.splice(0,4,-12,12,-9,16);PORTAL.splice(0,3,999,0,999);me.place(0,9,Math.PI);camYaw=0;armed=true;$('msg').textContent=''}
function shootaround(){shooting=true;enter('practice')}
function portal(title,then){const run=()=>{film.textContent=title;film.style.display='flex';film.animate([{clipPath:'circle(0%)'},{clipPath:'circle(100%)'}],500);setTimeout(()=>{then();film.animate([{opacity:1},{opacity:0}],800).onfinish=()=>{film.style.display='none';warp=null}},1300)};warp={t:0,run}}
const endP=endPossession;
endPossession=(...a)=>{if(!on)return endP(...a);const d=window.mcDef;window.mcDef=false;try{endP(...a)}finally{window.mcDef=d}};
const places=()=>{const s=map=='city'?[10.5,42]:[-7.5,16],c=(x,z)=>[clamp(x,BOUND[0]+2,BOUND[1]-2),clamp(z,BOUND[2]+2,BOUND[3]-2)];return[c(s[0]+4,s[1]),c(BOUND[0]+4,BOUND[3]-4),c(BOUND[1]-4,BOUND[3]-4)]};
const upd=update;
update=dt=>{if(on&&game.mode!=(shooting?'practice':'mypark'))off();
 if(warp){input.x=input.y=0;input.shoot=false;me.yaw+=dt*10;if(warp.run&&(warp.t+=dt)>.8){warp.run();warp.run=null}}
 upd(dt);
 if(on&&shooting&&typeof cpu!='undefined'&&cpu){cpu=false;game.ball=createBall();game.phase='dribble';game.shot=null;game.handler.reset(1);rival.place(me.x*.5,me.z-1.6,0)}
 const walk=game.mode=='mypark';spots=walk&&!on?places():[];
 shoot.hidden=!on||shooting||!!warp;leave.hidden=vs.hidden=!on||!shooting;
 vs.textContent=window.mcDef?'Remove Defender':'Add Defender';
 if(!walk){signs.forEach(e=>e.hidden=true);return}
 const list=on?[[9,-6]]:spots,near=list.some(p=>Math.hypot(me.x-p[0],me.z-p[1])<1);
 if(!near)armed=true;else if(armed&&!warp){armed=false;on?portal('MY PARK',()=>startMode('mypark')):portal('MY COURT',gym)}};
function arch(x,z){for(const s of[-1,1])box(x+s*.75,1.1,z,.14,2.2,.14,[.1,.8,1],1);box(x,2.2,z,1.64,.14,.14,[.1,.8,1],1);box(x,1.05,z-.05,1.3,2.05,.03,[.02,.15,.3])}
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
 for(const x of[-6,0,6])for(let z=-7;z<12;z+=5)box(x,9.85,z,2.4,.08,.6,[1,.95,.85],1);
 drawObj(cube,[0,3.45,-6.45],[1.8,1.1,.05],3);for(let i=-11;i<=11;i++){const a=(i%2?.45:-.35);drawObj(cube,[i,3,-11.15],[.08,6.6,.05],6,[Math.cos(a),Math.sin(a),0,-Math.sin(a),Math.cos(a),0,0,0,1],DARK)}
 for(const s of[-1,1]){if(cam.eye[0]*s<12.8)box(s*13,5,3,.3,10,30,DARK);box(s*1.9,4,-6.5,.08,4,.08,DARK)}
 box(4.6,1.6,-10,4.6,3.2,.5,DARK);box(4.6,1.6,-9.7,3.4,1.7,.1,WOOD);for(let i=0;i<8;i++){box(3.4+i*.35,3.1-(i%2)*.2,-9.4,.07,.14,.07,[1,.8,.5],1)}
 box(-4.6,.6,-10.4,6,1.2,.4,DARK);for(const x of[-4,-2.4])box(x,.75,-10,.7,1.5,.5,DARK);
 sofa(4.6,-9);sofa(-5.6,-9);box(-4,.42,-8.5,.8,.12,1.3,SOFA);box(-5.8,.3,-7.8,1.6,.4,.7,SOFA);for(const x of[3.7,5.5])box(x,.35,-7.8,.8,.45,.7,[.02,.025,.06]);
 arch(9,-6);signs[0].textContent='MY PARK';label(signs[0],9,-6,cam.VP);signs[1].hidden=signs[2].hidden=true};
const tile=document.createElement('button');tile.type='button';tile.innerHTML='<b>My Court</b><span>Your own private gym</span>';tile.onclick=()=>{unlockAudio();portal('MY COURT',gym)};const C=$('carousel'),first=[...C.children].find(t=>!t.hidden&&t.style.display!='none');C.insertBefore(tile,first?first.nextSibling:null);
})();
